import { describe, expect, it } from 'vitest';
import { TaskPlanSchema, TaskDecisionSchema } from './plan';

describe('task plan contracts', () => {
  it('accepts a bounded plan with supported actions', () => {
    expect(TaskPlanSchema.safeParse({ title: 'Create a note', summary: 'Save this reminder.', steps: [{ title: 'Create note', description: 'Save the reminder in notes.', action: 'create_note', requiresConfirmation: true }] }).success).toBe(true);
  });
  it('rejects unsupported actions and empty steps', () => {
    expect(TaskPlanSchema.safeParse({ title: 'Bad plan', summary: 'No steps.', steps: [] }).success).toBe(false);
    expect(TaskPlanSchema.safeParse({ title: 'Bad plan', summary: 'Unknown action.', steps: [{ title: 'Run code', description: 'Run arbitrary code.', action: 'execute_shell', requiresConfirmation: false }] }).success).toBe(false);
  });
  it('requires the immutable plan hash for decisions', () => {
    expect(TaskDecisionSchema.safeParse({ decision: 'approve', planHash: 'a'.repeat(64) }).success).toBe(true);
    expect(TaskDecisionSchema.safeParse({ decision: 'approve', planHash: 'bad' }).success).toBe(false);
  });
});
