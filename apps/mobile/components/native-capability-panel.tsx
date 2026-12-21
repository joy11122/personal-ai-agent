'use client';

import { useSyncExternalStore } from 'react';
import { buildNativeRuntime, readNativeRuntime, type NativeRuntime } from '../lib/native/capabilities';

const subscribe = () => () => undefined;
const getServerSnapshot = (): NativeRuntime => buildNativeRuntime('web', false);

export function NativeCapabilityPanel() {
  const runtime = useSyncExternalStore(subscribe, readNativeRuntime, getServerSnapshot);

  return (
    <section aria-labelledby="native-capabilities-title" className="mt-5 rounded-2xl border border-white/10 bg-slate-900/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 id="native-capabilities-title" className="text-sm font-semibold text-white">Device capabilities</h3>
          <p className="mt-1 text-xs text-slate-400">Native availability depends on the current runtime; actions still require your confirmation.</p>
        </div>
        <span className="rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-xs text-slate-300" aria-live="polite">
          {runtime.isNative ? runtime.platform.toUpperCase() : 'WEB BROWSER'}
        </span>
      </div>
      <ul className="mt-3 grid gap-2 sm:grid-cols-3">
        {runtime.capabilities.map(capability => (
          <li key={capability.id} className="rounded-xl border border-white/10 bg-black/20 p-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-200">{capability.label}</span>
              <span className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-semibold ${capability.available ? 'bg-emerald-400/10 text-emerald-200' : 'bg-amber-400/10 text-amber-200'}`}>{capability.available ? 'Available' : 'Disabled'}</span>
            </div>
            <p className="mt-2 text-[11px] leading-4 text-slate-500">{capability.reason}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
