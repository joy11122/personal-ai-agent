import { describe, expect, it } from 'vitest';
import { buildNativeRuntime } from './capabilities';

describe('native capability detection', () => {
  it('recognizes an Android runtime without enabling unimplemented actions', () => {
    const runtime = buildNativeRuntime('android', true);

    expect(runtime.platform).toBe('android');
    expect(runtime.isNative).toBe(true);
    expect(runtime.capabilities).toHaveLength(3);
    expect(runtime.capabilities.every(capability => capability.available === false)).toBe(true);
    expect(runtime.capabilities.every(capability => capability.reason.includes('permission'))).toBe(true);
  });

  it('treats browser execution as web and keeps native actions disabled', () => {
    const runtime = buildNativeRuntime('web', false);

    expect(runtime.platform).toBe('web');
    expect(runtime.isNative).toBe(false);
    expect(runtime.capabilities.every(capability => capability.available === false)).toBe(true);
  });

  it('normalizes unknown platforms to web without granting capabilities', () => {
    const runtime = buildNativeRuntime('desktop', false);

    expect(runtime.platform).toBe('web');
    expect(runtime.capabilities.every(capability => capability.available === false)).toBe(true);
  });
});
