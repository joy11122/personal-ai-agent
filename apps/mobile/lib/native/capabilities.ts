import { Capacitor } from '@capacitor/core';

export type NativePlatform = 'android' | 'ios' | 'web';
export type NativeCapabilityId = 'local_notifications' | 'sms_composer' | 'app_launch';

export type NativeCapability = {
  id: NativeCapabilityId;
  label: string;
  available: false;
  reason: string;
};

export type NativeRuntime = {
  platform: NativePlatform;
  isNative: boolean;
  capabilities: NativeCapability[];
};

const CAPABILITIES: Array<Pick<NativeCapability, 'id' | 'label'>> = [
  { id: 'local_notifications', label: 'Local alarms and notifications' },
  { id: 'sms_composer', label: 'SMS composer' },
  { id: 'app_launch', label: 'Open installed apps' },
];

/**
 * Builds a conservative capability report. A platform is never considered
 * capable merely because it is Android; each native feature stays disabled
 * until its plugin, permission flow and device tests are implemented.
 */
export function buildNativeRuntime(platform: string, isNative: boolean): NativeRuntime {
  const normalizedPlatform: NativePlatform =
    platform === 'android' || platform === 'ios' ? platform : 'web';

  return {
    platform: normalizedPlatform,
    isNative,
    capabilities: CAPABILITIES.map(({ id, label }) => ({
      id,
      label,
      available: false,
      reason: normalizedPlatform === 'android' && isNative
        ? 'Android detected. Native handler, permission flow and device validation are still pending.'
        : 'This feature is not available in the current runtime.',
    })),
  };
}

export function readNativeRuntime(): NativeRuntime {
  return buildNativeRuntime(Capacitor.getPlatform(), Capacitor.isNativePlatform());
}
