import { z } from 'zod';

export const ExecuteTaskStepInputSchema = z.object({
  planHash: z.string().regex(/^[a-f0-9]{64}$/),
  confirmed: z.literal(true),
});
export type ExecuteTaskStepInput = z.infer<typeof ExecuteTaskStepInputSchema>;
