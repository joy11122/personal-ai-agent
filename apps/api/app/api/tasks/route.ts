import { NextRequest } from 'next/server';
import { CreateTaskInputSchema } from '@paa/shared';
import { apiResponse, consumeRateLimit, isTrustedOrigin, optionsResponse, rateLimitKey } from '@/lib/auth/security';
import { getAuthenticatedSession } from '@/lib/auth/session';
import { createAiPlan, hashTaskPlan } from '@/lib/ai/planner';
import { ActionExecution } from '@/lib/models/action-execution';
import { TaskPlan } from '@/lib/models/task-plan';
import { connectToDatabase } from '@/lib/mongodb';

export const runtime = 'nodejs';
export function OPTIONS(req: NextRequest) { return optionsResponse(req); }
export async function GET(req: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) return apiResponse(req, { error: 'Authentication required.' }, 401);
  try {
    await connectToDatabase();
    await TaskPlan.updateMany({ userId: session.user.id, status: 'pending', expiresAt: { $lte: new Date() } }, { $set: { status: 'expired' } });
    const rows = await TaskPlan.find({ userId: session.user.id }).sort({ createdAt: -1 }).limit(30).lean();
    if (rows.length === 0) return apiResponse(req, { tasks: [] });
    const executions = await ActionExecution.find({ userId: session.user.id, taskId: { $in: rows.map(row => row._id) } }).lean();
    const byTask = new Map<string, typeof executions>();
    for (const execution of executions) {
      const key = String(execution.taskId);
      byTask.set(key, [...(byTask.get(key) ?? []), execution]);
    }
    return apiResponse(req, { tasks: rows.map(row => ({
      id: String(row._id),
      instruction: row.instruction,
      inputMode: row.inputMode,
      title: row.title,
      summary: row.summary,
      steps: row.steps,
      clarificationNeeded: row.clarificationNeeded,
      status: row.status,
      planHash: row.planHash,
      expiresAt: row.expiresAt,
      createdAt: row.createdAt,
      executions: (byTask.get(String(row._id)) ?? []).map(execution => ({
        stepIndex: execution.stepIndex,
        status: execution.status,
        result: execution.result,
      })),
    })) });
  } catch {
    return apiResponse(req, { error: 'Unable to load task plans.' }, 500);
  }
}
export async function POST(req: NextRequest) {
  if (!isTrustedOrigin(req)) return apiResponse(req, { error: 'Untrusted request origin.' }, 403);
  const session = await getAuthenticatedSession();
  if (!session) return apiResponse(req, { error: 'Authentication required.' }, 401);
  try {
    const parsed = CreateTaskInputSchema.safeParse(await req.json());
    if (!parsed.success) return apiResponse(req, { error: 'Enter an instruction between 1 and 4,000 characters.' }, 400);
    await connectToDatabase();
    if (!await consumeRateLimit(rateLimitKey(req, 'task-plan', session.user.id), 10, 60_000)) return apiResponse(req, { error: 'Too many planning requests. Please wait a minute.' }, 429);
    const plan = await createAiPlan(parsed.data.instruction);
    const planHash = hashTaskPlan(plan);
    const task = await TaskPlan.create({ userId: session.user.id, instruction: parsed.data.instruction, inputMode: parsed.data.inputMode, ...plan, planHash, status: 'pending', expiresAt: new Date(Date.now() + 30 * 60_000) });
    return apiResponse(req, { task: { id: String(task._id), instruction: task.instruction, inputMode: task.inputMode, title: task.title, summary: task.summary, steps: task.steps, clarificationNeeded: task.clarificationNeeded, status: task.status, planHash: task.planHash, expiresAt: task.expiresAt, createdAt: task.createdAt, executions: [] } }, 201);
  } catch (error) {
    if (error instanceof Error && error.message === 'AI_NOT_CONFIGURED') return apiResponse(req, { error: 'AI is not configured yet. Add the server-side AI_API_KEY to enable planning.' }, 503);
    if (error instanceof Error && error.message === 'AI_PROVIDER_ERROR') return apiResponse(req, { error: 'The AI provider could not create a plan. Please try again.' }, 502);
    return apiResponse(req, { error: 'Unable to create a safe task plan. Please rephrase and try again.' }, 502);
  }
}
