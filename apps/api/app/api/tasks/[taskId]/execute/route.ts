import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { ExecuteTaskStepInputSchema } from '@paa/shared';
import { apiResponse, consumeRateLimit, isTrustedOrigin, optionsResponse, rateLimitKey } from '@/lib/auth/security';
import { getAuthenticatedSession } from '@/lib/auth/session';
import { ActionExecution } from '@/lib/models/action-execution';
import { Note } from '@/lib/models/note';
import { TaskPlan } from '@/lib/models/task-plan';
import { connectToDatabase } from '@/lib/mongodb';

export const runtime = 'nodejs';
type Context = { params: Promise<{ taskId: string }> };
export function OPTIONS(req: NextRequest) { return optionsResponse(req); }

export async function POST(req: NextRequest, context: Context) {
  if (!isTrustedOrigin(req)) return apiResponse(req, { error: 'Untrusted request origin.' }, 403);
  const session = await getAuthenticatedSession();
  if (!session) return apiResponse(req, { error: 'Authentication required.' }, 401);

  try {
    const { taskId } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(taskId)) return apiResponse(req, { error: 'Task not found.' }, 404);
    const parsed = ExecuteTaskStepInputSchema.safeParse(await req.json());
    if (!parsed.success) return apiResponse(req, { error: 'Explicit confirmation and a valid plan hash are required.' }, 400);

    await connectToDatabase();
    if (!await consumeRateLimit(rateLimitKey(req, 'task-execute', session.user.id), 20, 60_000)) {
      return apiResponse(req, { error: 'Too many execution attempts. Please wait a minute.' }, 429);
    }

    const task = await TaskPlan.findOne({
      _id: taskId,
      userId: session.user.id,
      status: 'approved',
      planHash: parsed.data.planHash,
      expiresAt: { $gt: new Date() },
    }).lean();
    if (!task) return apiResponse(req, { error: 'Only an approved, unchanged, unexpired plan can be executed.' }, 409);

    const stepIndex = Number(req.nextUrl.searchParams.get('step'));
    if (!Number.isInteger(stepIndex) || stepIndex < 0 || stepIndex >= task.steps.length) {
      return apiResponse(req, { error: 'Invalid task step.' }, 400);
    }
    const step = task.steps[stepIndex];
    if (!step) return apiResponse(req, { error: 'Task step not found.' }, 404);

    let record;
    try {
      record = await ActionExecution.create({
        userId: session.user.id,
        taskId: task._id,
        stepIndex,
        planHash: task.planHash,
        action: step.action,
        status: 'running',
      });
    } catch (error) {
      if (error instanceof mongoose.mongo.MongoServerError && error.code === 11000) {
        const existing = await ActionExecution.findOne({ userId: session.user.id, taskId: task._id, stepIndex }).lean();
        return apiResponse(req, {
          error: existing?.status === 'completed' ? 'This step has already been executed.' : 'This step has already been submitted and cannot be repeated.',
          execution: existing ? { status: existing.status, result: existing.result } : undefined,
        }, 409);
      }
      throw error;
    }

    try {
      if (step.action === 'create_note') {
        const note = await Note.create({
          userId: session.user.id,
          taskId: task._id,
          stepIndex,
          title: step.title,
          content: step.description,
        });
        const result = { kind: 'note' as const, noteId: String(note._id), message: 'Note saved to your private account.' };
        await ActionExecution.updateOne({ _id: record._id, userId: session.user.id }, { $set: { status: 'completed', result } });
        return apiResponse(req, { execution: { status: 'completed', result } }, 201);
      }

      if (step.action === 'search_web') {
        const query = (step.target?.trim() || step.description).slice(0, 300);
        const url = 'https://www.google.com/search?' + new URLSearchParams({ q: query }).toString();
        const result = { kind: 'web_search' as const, url, message: 'Search link prepared. Open it yourself when ready.' };
        await ActionExecution.updateOne({ _id: record._id, userId: session.user.id }, { $set: { status: 'completed', result } });
        return apiResponse(req, { execution: { status: 'completed', result } }, 201);
      }

      const result = { kind: 'unsupported' as const, message: 'This action needs native Android or a dedicated integration and is not available on this platform yet.' };
      await ActionExecution.updateOne({ _id: record._id, userId: session.user.id }, { $set: { status: 'blocked', result } });
      return apiResponse(req, { execution: { status: 'blocked', result }, error: result.message }, 422);
    } catch {
      await ActionExecution.updateOne({ _id: record._id, userId: session.user.id }, { $set: { status: 'failed', result: { kind: 'unsupported', message: 'The action could not be completed. It will not be retried automatically.' } } });
      return apiResponse(req, { error: 'The action failed safely. No automatic retry was attempted.' }, 500);
    }
  } catch {
    return apiResponse(req, { error: 'Unable to execute this task step safely.' }, 500);
  }
}
