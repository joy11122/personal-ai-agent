import { z } from 'zod';

export const PlanStepSchema = z.object({
  title: z.string().trim().min(2).max(100),
  description: z.string().trim().min(2).max(500),
  action: z.enum(['open_app', 'send_message', 'set_alarm', 'search_web', 'create_note', 'ask_user']),
  target: z.string().trim().max(200).optional(),
  requiresConfirmation: z.boolean(),
});
export const TaskPlanSchema = z.object({
  title: z.string().trim().min(2).max(120),
  summary: z.string().trim().min(2).max(600),
  steps: z.array(PlanStepSchema).min(1).max(8),
  clarificationNeeded: z.string().trim().max(300).optional(),
});
export const CreateTaskInputSchema = z.object({
  instruction: z.string().trim().min(1).max(4000),
  inputMode: z.enum(['text', 'voice']),
});
export const TaskDecisionSchema = z.object({
  decision: z.enum(['approve', 'cancel']),
  planHash: z.string().regex(/^[a-f0-9]{64}$/),
});
export type PlanStep = z.infer<typeof PlanStepSchema>;
export type TaskPlan = z.infer<typeof TaskPlanSchema>;
export type CreateTaskInput = z.infer<typeof CreateTaskInputSchema>;
