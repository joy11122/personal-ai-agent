import { Capacitor, registerPlugin } from '@capacitor/core';

type SpeechResult = { transcript: string };
type PermissionResult = { granted: boolean };
type AlarmResult = { scheduled: boolean; id: number };
type OpenResult = { opened: boolean };

type DeviceActionsPlugin = {
  recognizeSpeech(options: { language: 'bn-BD' | 'en-US' }): Promise<SpeechResult>;
  requestNotificationPermission(): Promise<PermissionResult>;
  scheduleAlarm(options: { title: string; body: string; at: number }): Promise<AlarmResult>;
  openSmsComposer(options: { phone: string; body: string }): Promise<OpenResult>;
  launchApp(options: { packageName: string }): Promise<OpenResult>;
};

const DeviceActions = registerPlugin<DeviceActionsPlugin>('DeviceActions');

function assertAndroidNative() {
  if (!Capacitor.isNativePlatform() || Capacitor.getPlatform() !== 'android') {
    throw new Error('This action is available only in the Android app.');
  }
}

export async function recognizeNativeSpeech(language: 'bn-BD' | 'en-US') {
  assertAndroidNative();
  return DeviceActions.recognizeSpeech({ language });
}

export async function requestNotificationPermission() {
  assertAndroidNative();
  return DeviceActions.requestNotificationPermission();
}

export async function scheduleDeviceAlarm(options: { title: string; body: string; at: number }) {
  assertAndroidNative();
  return DeviceActions.scheduleAlarm(options);
}

export async function openSmsComposer(options: { phone: string; body: string }) {
  assertAndroidNative();
  return DeviceActions.openSmsComposer(options);
}

export async function launchInstalledApp(packageName: string) {
  assertAndroidNative();
  return DeviceActions.launchApp({ packageName });
}
