'use client';

import { useEffect, useState } from 'react';
import { readNativeRuntime, type NativeRuntime } from '../lib/native/capabilities';

export function NativeCapabilityPanel() {
  const [runtime, setRuntime] = useState<NativeRuntime | null>(null);

  useEffect(() => {
    setRuntime(readNativeRuntime());
  }, []);

  return (
    <section aria-labelledby="native-capabilities-title" className="mt-5 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 id="native-capabilities-title" className="text-sm font-semibold text-white">Device capabilities</h3>
          <p className="mt-1 text-xs text-slate-400">Native features are enabled only after implementation and device testing.</p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300" aria-live="polite">
          {runtime ? (runtime.isNative ? runtime.platform.toUpperCase() : 'WEB BROWSER') : 'Detecting…'}
        </span>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {(runtime?.capabilities ?? [
          { id: 'local_notifications', label: 'Local alarms and notifications', available: false as const },
          { id: 'sms_composer', label: 'SMS composer', available: false as const },
          { id: 'app_launch', label: 'Open installed apps', available: false as const },
        ]).map(capability => (
          <li key={capability.id} className="rounded-xl border border-white/10 bg-black/20 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-200">{capability.label}</span>
              <span className="shrink-0 rounded-full bg-amber-400/10 px-2 py-0.5 text-[10px] font-semibold text-amber-200">Disabled</span>
            </div>
            <p className="mt-2 text-[11px] leading-4 text-slate-500">
              {'reason' in capability ? capability.reason : 'Checking the current device runtime.'}
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}
