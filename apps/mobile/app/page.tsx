import { AccountPanel } from '../components/account-panel';
import { NativeCapabilityPanel } from '../components/native-capability-panel';
import { TaskWorkspace } from '../components/task-workspace';
import { DeviceTools } from '../components/device-tools';

export default function HomePage() {
  return (
    <main className="min-h-screen px-4 py-8 sm:px-8">
      <div className="mx-auto flex min-h-[calc(100dvh-4rem)] w-full max-w-3xl flex-col">
        <header className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="grid size-10 place-items-center rounded-2xl border border-white/10 bg-white/5 text-lg">✦</div>
            <div><p className="text-sm font-semibold tracking-wide text-white">PERSONAL AI</p><p className="text-xs text-slate-400">Your assistant, under your control</p></div>
          </div>
          <span className="rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-xs text-emerald-300">Phase 5 · Native foundation</span>
        </header>
        <section className="flex flex-1 flex-col justify-center py-10">
          <p className="mb-3 text-sm font-medium text-indigo-300">PRIVATE · PERMISSION-BASED · PERSONAL</p>
          <h1 className="max-w-2xl text-4xl font-semibold tracking-tight text-white sm:text-6xl">A capable assistant. <span className="text-slate-400">You stay in control.</span></h1>
          <p className="mt-5 max-w-xl text-base leading-7 text-slate-300">Give an instruction by text or voice. Review the AI-generated plan, approve it, then confirm each supported step separately. Android reminders, SMS composer and app launching are available as separate, user-confirmed tools.</p>
          <div className="mt-8"><AccountPanel /></div>
          <NativeCapabilityPanel />
          <DeviceTools />
          <TaskWorkspace />
        </section>
        <footer className="border-t border-white/10 pt-5 text-xs text-slate-500">Phase 5 · Bengali/English voice input, runtime capability detection and native Android integration foundation. Native actions require explicit confirmation; reminder delivery and app compatibility must be verified on a physical device.</footer>
      </div>
    </main>
  );
}
