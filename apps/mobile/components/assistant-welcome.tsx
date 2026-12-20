export function AssistantWelcome() {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-5 shadow-2xl shadow-black/20">
      <div className="flex items-center gap-3">
        <div className="grid size-10 place-items-center rounded-xl bg-indigo-400/15 text-xl text-indigo-200">✧</div>
        <div><p className="font-medium text-white">Your command center is being prepared</p><p className="text-sm text-slate-400">Chat, voice and device tools arrive in later phases.</p></div>
      </div>
      <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
        {['Voice assistant', 'Task approvals', 'Device tools'].map((item) => <div className="rounded-xl border border-white/10 bg-slate-900/70 px-3 py-3 text-center text-xs text-slate-300" key={item}>{item}</div>)}
      </div>
      <p className="mt-4 text-xs leading-5 text-slate-500">No device action can run from this foundation screen. Execution will be added behind an explicit approval flow.</p>
    </div>
  );
}
