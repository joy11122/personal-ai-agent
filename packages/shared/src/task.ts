import { z } from 'zod';

export const TaskInputModeSchema = z.enum(['text', 'voice']);
export const TaskInstructionSchema = z.object({
  instruction: z.string().trim().min(1).max(4_000),
  inputMode: TaskInputModeSchema,
});

export type TaskInputMode = z.infer<typeof TaskInputModeSchema>;
export type TaskInstruction = z.infer<typeof TaskInstructionSchema>;
