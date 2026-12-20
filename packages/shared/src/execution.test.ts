import { describe, expect, it } from 'vitest';
import { ExecuteTaskStepInputSchema } from './execution';

describe('task step execution contract', () => {
  it('requires the exact plan hash and explicit confirmation', () => {
    expect(ExecuteTaskStepInputSchema.safeParse({ planHash: 'a'.repeat(64), confirmed: true }).success).toBe(true);
    expect(ExecuteTaskStepInputSchema.safeParse({ planHash: 'a'.repeat(64), confirmed: false }).success).toBe(false);
    expect(ExecuteTaskStepInputSchema.safeParse({ planHash: 'bad', confirmed: true }).success).toBe(false);
  });
});
