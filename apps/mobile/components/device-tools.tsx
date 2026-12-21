'use client';

import { useState, useSyncExternalStore } from 'react';
import { Capacitor } from '@capacitor/core';
import { launchInstalledApp, openSmsComposer, requestNotificationPermission, scheduleDeviceAlarm } from '../lib/native/device-actions';

const subscribe = () => () => undefined;
const isAndroidNative = () => Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android';

export function DeviceTools() {
  const available = useSyncExternalStore(subscribe, isAndroidNative, () => false);
  const [title, setTitle] = useState('Reminder');
  const [body, setBody] = useState('');
  const [at, setAt] = useState('');
  const [phone, setPhone] = useState('');
  const [sms, setSms] = useState('');
  const [packageName, setPackageName] = useState('');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  async function run(action: () => Promise<unknown>, confirmText: string) {
    if (!window.confirm(confirmText)) return;
    setBusy(true); setMessage('');
    try { await action(); setMessage('Android action handed off successfully.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to complete this action.'); }
    finally { setBusy(false); }
  }

  async function createReminder() {
    const timestamp = new Date(at).getTime();
    if (!Number.isFinite(timestamp) || timestamp <= Date.now()) throw new Error('Choose a future date and time.');
    const permission = await requestNotificationPermission();
    if (!permission.granted) throw new Error('Notification permission was not granted.');
    await scheduleDeviceAlarm({ title, body, at: timestamp });
  }

  if (!available) return null;

  return (
    <section className="mt-5 space-y-4 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
      <div><h3 className="text-sm font-semibold text-white">Android device tools</h3><p className="mt-1 text-xs text-slate-400">Each action requires a separate confirmation. SMS opens your messaging app; this assistant never sends it for you.</p></div>
      <form onSubmit={event => { event.preventDefault(); void run(createReminder, 'Schedule this reminder on your Android device?'); }} className="space-y-2 rounded-xl border border-white/10 p-3">
        <h4 className="text-sm font-medium text-slate-200">Local reminder</h4>
        <input aria-label="Reminder title" value={title} onChange={e => setTitle(e.target.value)} maxLength={100} required className="w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm text-white" placeholder="Title" />
        <input aria-label="Reminder message" value={body} onChange={e => setBody(e.target.value)} maxLength={300} className="w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm text-white" placeholder="Reminder message (optional)" />
        <input aria-label="Reminder date and time" type="datetime-local" value={at} onChange={e => setAt(e.target.value)} required className="w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm text-white" />
        <button disabled={busy} className="rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Schedule reminder</button>
      </form>
      <form onSubmit={event => { event.preventDefault(); void run(() => openSmsComposer({ phone, body: sms }), 'Open your messaging app with this recipient and message? You will review and send it yourself.'); }} className="space-y-2 rounded-xl border border-white/10 p-3">
        <h4 className="text-sm font-medium text-slate-200">SMS composer</h4>
        <input aria-label="Phone number" value={phone} onChange={e => setPhone(e.target.value)} required maxLength={20} className="w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm text-white" placeholder="+8801XXXXXXXXX" />
        <textarea aria-label="SMS message" value={sms} onChange={e => setSms(e.target.value)} maxLength={1000} rows={2} className="w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm text-white" placeholder="Message" />
        <button disabled={busy} className="rounded-lg border border-white/20 px-3 py-2 text-xs text-slate-200 disabled:opacity-50">Open SMS app</button>
      </form>
      <form onSubmit={event => { event.preventDefault(); void run(() => launchInstalledApp(packageName), 'Open the Android app with this package name?'); }} className="space-y-2 rounded-xl border border-white/10 p-3">
        <h4 className="text-sm font-medium text-slate-200">Open installed app</h4>
        <input aria-label="Android package name" value={packageName} onChange={e => setPackageName(e.target.value)} required maxLength={200} pattern="[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)+" className="w-full rounded-lg border border-white/10 bg-slate-950 p-2 text-sm text-white" placeholder="com.example.app" />
        <button disabled={busy} className="rounded-lg border border-white/20 px-3 py-2 text-xs text-slate-200 disabled:opacity-50">Open app</button>
      </form>
      {message && <p role="status" className="text-xs text-slate-300">{message}</p>}
    </section>
  );
}
