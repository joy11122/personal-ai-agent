import { NextRequest } from 'next/server';
import mongoose from 'mongoose';
import { TaskDecisionSchema } from '@paa/shared';
import { apiResponse, isTrustedOrigin, optionsResponse } from '@/lib/auth/security';
import { getAuthenticatedSession } from '@/lib/auth/session';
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
    const parsed = TaskDecisionSchema.safeParse(await req.json());
    if (!parsed.success) return apiResponse(req, { error: 'Invalid task decision.' }, 400);
    await connectToDatabase();
    const now = new Date();
    const task = await TaskPlan.findOneAndUpdate(
      { _id: taskId, userId: session.user.id, status: 'pending', planHash: parsed.data.planHash, expiresAt: { $gt: now } },
      { $set: { status: parsed.data.decision === 'approve' ? 'approved' : 'cancelled', decidedAt: now } },
      { new: true, runValidators: true },
    ).lean();
    if (!task) return apiResponse(req, { error: 'This plan has expired, changed, or was already decided. Refresh your task list.' }, 409);
    return apiResponse(req, { task: { id: String(task._id), status: task.status, decidedAt: task.decidedAt }, message: parsed.data.decision === 'approve' ? 'Plan approved. No device actions have been executed.' : 'Plan cancelled.' });
  } catch { return apiResponse(req, { error: 'Unable to save your decision.' }, 500); }
}
