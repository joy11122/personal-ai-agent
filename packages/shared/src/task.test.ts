import { describe, expect, it } from 'vitest';
import { TaskInstructionSchema } from './task';

describe('TaskInstructionSchema', () => {
  it('accepts a valid text instruction', () => {
    expect(TaskInstructionSchema.safeParse({ instruction: 'Summarize my latest email', inputMode: 'text' }).success).toBe(true);
  });
  it('accepts a valid voice instruction', () => {
    expect(TaskInstructionSchema.safeParse({ instruction: 'Open my calendar', inputMode: 'voice' }).success).toBe(true);
  });
  it('rejects an empty instruction', () => {
    expect(TaskInstructionSchema.safeParse({ instruction: '   ', inputMode: 'text' }).success).toBe(false);
  });
  it('rejects an unsupported input mode', () => {
    expect(TaskInstructionSchema.safeParse({ instruction: 'Open my calendar', inputMode: 'automatic' }).success).toBe(false);
  });
});
