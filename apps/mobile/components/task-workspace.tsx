'use client';
import { useCallback, useEffect, useState } from 'react';

type Step = { title: string; description: string; action: string; target?: string; requiresConfirmation: boolean };
type Task = { id: string; instruction: string; inputMode: 'text' | 'voice'; title: string; summary: string; steps: Step[]; clarificationNeeded?: string; status: 'pending' | 'approved' | 'cancelled' | 'expired'; planHash: string; expiresAt: string; createdAt: string };
type ApiResult = { task?: Task; tasks?: Task[]; error?: string };
const API = (process.env.NEXT_PUBLIC_API_BASE_URL ?? 'http://localhost:3001').replace(/\/$/, '');
function deviceId() { const key = 'paa_device_id'; let id = window.localStorage.getItem(key); if (!id) { id = window.crypto.randomUUID(); window.localStorage.setItem(key, id); } return id; }
async function api(path: string, method = 'GET', body?: unknown): Promise<ApiResult> {
  const android = navigator.userAgent.includes('Android');
  const response = await fetch(API + path, { method, credentials: 'include', headers: { 'Content-Type': 'application/json', 'X-Device-Id': deviceId(), 'X-Device-Name': android ? 'Android device' : 'Web browser', 'X-Device-Platform': android ? 'android' : 'web' }, ...(body === undefined ? {} : { body: JSON.stringify(body) }) });
  const data = await response.json() as ApiResult;
  if (!response.ok) throw new Error(data.error ?? 'Request failed.');
  return data;
}
type SpeechRecognitionLike = { lang: string; interimResults: boolean; onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null; onerror: (() => void) | null; onend: (() => void) | null; start: () => void; stop: () => void };
type SpeechWindow = Window & { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };

export function TaskWorkspace() {
  const [instruction, setInstruction] = useState('');
  const [tasks, setTasks] = useState<Task[]>([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('text');
  const [listening, setListening] = useState(false);
  const refresh = useCallback(async () => { const result = await api('/api/tasks'); setTasks(result.tasks ?? []); }, []);
  useEffect(() => { let active = true; void api('/api/tasks').then(result => { if (active) setTasks(result.tasks ?? []); }).catch(() => { if (active) setTasks([]); }); return () => { active = false; }; }, []);
  async function createPlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('');
    try { const result = await api('/api/tasks', 'POST', { instruction, inputMode }); if (result.task) setTasks(current => [result.task!, ...current]); setInstruction(''); setMessage('Plan created. Review each step before deciding.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to create a plan.'); }
    finally { setBusy(false); }
  }
  async function decide(task: Task, decision: 'approve' | 'cancel') {
    setBusy(true); setMessage('');
    try { await api(`/api/tasks/${task.id}/decision`, 'POST', { decision, planHash: task.planHash }); await refresh(); setMessage(decision === 'approve' ? 'Approved. No device action has run.' : 'Plan cancelled.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to save decision.'); }
    finally { setBusy(false); }
  }
  function startVoice() {
    const Speech = (window as SpeechWindow).SpeechRecognition ?? (window as SpeechWindow).webkitSpeechRecognition;
    if (!Speech) { setMessage('Voice input is not supported in this browser. You can type your instruction instead.'); return; }
    const recognition = new Speech(); recognition.lang = 'en-US'; recognition.interimResults = false;
    recognition.onresult = event => { const transcript = Array.from(event.results).map(result => result[0]?.transcript ?? '').join(' ').trim(); if (transcript) { setInstruction(current => current ? current + ' ' + transcript : transcript); setInputMode('voice'); } };
    recognition.onerror = () => { setMessage('Could not capture voice. Check microphone permission and try again.'); setListening(false); };
    recognition.onend = () => setListening(false);
    setListening(true); recognition.start();
  }
  const pending = tasks.filter(task => task.status === 'pending');
  return <section className="mt-8 space-y-5">
    <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">AI task planner</p><h2 className="mt-1 text-2xl font-semibold text-white">What would you like me to do?</h2><p className="mt-2 text-sm text-slate-400">Describe a task. The assistant will prepare a plan for your review—nothing runs automatically.</p></div>
    <form onSubmit={event => void createPlan(event)} className="rounded-3xl border border-white/10 bg-slate-900/80 p-4 sm:p-5">
      <label htmlFor="task-instruction" className="text-sm font-medium text-slate-200">Your instruction</label>
      <textarea id="task-instruction" value={instruction} onChange={event => { setInstruction(event.target.value); setInputMode('text'); }} maxLength={4000} rows={3} required placeholder="Example: Remind me to call my family tomorrow morning." className="mt-2 w-full resize-y rounded-2xl border border-white/10 bg-slate-950 p-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-slate-500">{instruction.length}/4000 characters</span><div className="flex gap-2"><button type="button" onClick={startVoice} disabled={busy || listening} className="rounded-xl border border-white/15 px-3 py-2 text-sm text-slate-200 disabled:opacity-50">{listening ? 'Listening…' : 'Use voice'}</button><button type="submit" disabled={busy || !instruction.trim()} className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Preparing…' : 'Create plan'}</button></div></div>
    </form>
    {message && <p role="status" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300">{message}</p>}
    <div className="space-y-3"><div className="flex items-center justify-between"><h3 className="font-semibold text-white">Your plans</h3><span className="text-xs text-slate-500">{pending.length} awaiting review</span></div>
      {tasks.length === 0 ? <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">Your task plans will appear here.</div> : tasks.map(task => <article key={task.id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="font-semibold text-white">{task.title}</h4><p className="mt-1 text-sm text-slate-400">{task.summary}</p></div><span className={`rounded-full px-2.5 py-1 text-xs ${task.status === 'pending' ? 'bg-amber-400/10 text-amber-200' : task.status === 'approved' ? 'bg-emerald-400/10 text-emerald-200' : 'bg-white/10 text-slate-300'}`}>{task.status}</span></div>
        <ol className="mt-4 space-y-3">{task.steps.map((step, index) => <li key={index} className="rounded-xl border border-white/10 bg-black/20 p-3"><div className="flex items-start gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-indigo-400/15 text-xs text-indigo-200">{index + 1}</span><div className="min-w-0"><p className="text-sm font-medium text-white">{step.title}</p><p className="mt-1 text-sm text-slate-400">{step.description}</p>{step.target && <p className="mt-1 break-all text-xs text-slate-500">Target: {step.target}</p>}{step.requiresConfirmation && <p className="mt-2 text-xs text-amber-200">Requires confirmation</p>}</div></div></li>)}</ol>
        {task.clarificationNeeded && <p className="mt-3 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-100">Need more information: {task.clarificationNeeded}</p>}
        {task.status === 'pending' && <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={busy || new Date(task.expiresAt).getTime() <= Date.now()} onClick={() => void decide(task, 'approve')} className="rounded-xl bg-emerald-500/90 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Approve plan</button><button type="button" disabled={busy} onClick={() => void decide(task, 'cancel')} className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200 disabled:opacity-40">Cancel</button><span className="self-center text-xs text-slate-500">Expires {new Date(task.expiresAt).toLocaleString()}</span></div>}
      </article>)}
    </div>
    <p className="text-xs leading-5 text-slate-500">Approval records your consent to this exact plan only. Phase 3 does not execute device actions. Plans expire after 30 minutes.</p>
  </section>;
}
