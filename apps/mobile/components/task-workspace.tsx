'use client';
import { useCallback, useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { recognizeNativeSpeech } from '../lib/native/device-actions';

type Step = { title: string; description: string; action: string; target?: string; requiresConfirmation: boolean };
type Task = { executions?: Array<{ stepIndex: number; status: 'completed' | 'blocked' | 'failed' | 'running'; result?: { kind: 'note' | 'web_search' | 'unsupported'; noteId?: string; url?: string; message: string } }>; id: string; instruction: string; inputMode: 'text' | 'voice'; title: string; summary: string; steps: Step[]; clarificationNeeded?: string; status: 'pending' | 'approved' | 'cancelled' | 'expired'; planHash: string; expiresAt: string; createdAt: string };
type Execution = { status: 'completed' | 'blocked' | 'failed' | 'running'; result?: { kind: 'note' | 'web_search' | 'unsupported'; noteId?: string; url?: string; message: string } };
type Note = { id: string; title: string; content: string; createdAt: string };
type ApiResult = { task?: Task; tasks?: Task[]; execution?: Execution; notes?: Note[]; error?: string };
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
  const [notes, setNotes] = useState<Note[]>([]);
  const [executions, setExecutions] = useState<Record<string, Execution>>({});
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [inputMode, setInputMode] = useState<'text' | 'voice'>('text');
  const [listening, setListening] = useState(false);
  const [voiceLanguage, setVoiceLanguage] = useState<'bn-BD' | 'en-US'>('bn-BD');
  const refresh = useCallback(async () => { const result = await api('/api/tasks'); setTasks(result.tasks ?? []); }, []);
  const refreshNotes = useCallback(async () => { const result = await api('/api/notes'); setNotes(result.notes ?? []); }, []);
  useEffect(() => {
    let active = true;
    void Promise.all([api('/api/tasks'), api('/api/notes')]).then(([taskResult, noteResult]) => {
      if (!active) return;
      setTasks(taskResult.tasks ?? []);
      setNotes(noteResult.notes ?? []);
    }).catch(() => { if (active) setMessage('Sign in to load your plans and private notes.'); });
    return () => { active = false; };
  }, []);
  async function createPlan(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage('');
    try { const result = await api('/api/tasks', 'POST', { instruction, inputMode }); if (result.task) setTasks(current => [result.task!, ...current]); setInstruction(''); setMessage('Plan created. Review every step before approving.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to create a plan.'); }
    finally { setBusy(false); }
  }
  async function decide(task: Task, decision: 'approve' | 'cancel') {
    setBusy(true); setMessage('');
    try { await api(`/api/tasks/${task.id}/decision`, 'POST', { decision, planHash: task.planHash }); await refresh(); setMessage(decision === 'approve' ? 'Plan approved. No action has run yet; each supported step needs your confirmation.' : 'Plan cancelled.'); }
    catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to save decision.'); }
    finally { setBusy(false); }
  }
  async function executeStep(task: Task, step: Step, index: number) {
    if (!window.confirm(`Run this step now?\n\n${step.title}\n${step.description}\n\nOnly this step will be submitted. You can cancel safely.`)) return;
    setBusy(true); setMessage('');
    try {
      const result = await api(`/api/tasks/${task.id}/execute?step=${index}`, 'POST', { planHash: task.planHash, confirmed: true });
      if (result.execution) setExecutions(current => ({ ...current, [`${task.id}:${index}`]: result.execution! }));
      await refresh();
      await refreshNotes();
      setMessage(result.execution?.result?.message ?? 'Step submitted.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to execute this step.');
    } finally { setBusy(false); }
  }
  async function startVoice() {
    if (Capacitor.isNativePlatform() && Capacitor.getPlatform() === 'android') {
      setListening(true); setMessage('Opening Android voice input…');
      try {
        const result = await recognizeNativeSpeech(voiceLanguage);
        const transcript = result.transcript.trim();
        if (transcript) {
          setInstruction(current => current ? current + ' ' + transcript : transcript);
          setInputMode('voice');
          setMessage('Voice captured. Review the transcript before creating your plan.');
        }
      } catch (error) {
        setMessage(error instanceof Error ? error.message : 'Android voice input failed. You can type instead.');
      } finally { setListening(false); }
      return;
    }
    const Speech = (window as SpeechWindow).SpeechRecognition ?? (window as SpeechWindow).webkitSpeechRecognition;
    if (!Speech) { setMessage('Voice input is not supported in this browser. You can type your instruction instead.'); return; }
    const recognition = new Speech(); recognition.lang = voiceLanguage; recognition.interimResults = false;
    recognition.onresult = event => { const transcript = Array.from(event.results).map(result => result[0]?.transcript ?? '').join(' ').trim(); if (transcript) { setInstruction(current => current ? current + ' ' + transcript : transcript); setInputMode('voice'); setMessage('Voice captured. Review the transcript before creating your plan.'); } };
    recognition.onerror = () => { setMessage('Could not capture voice. Check microphone permission and try again.'); setListening(false); };
    recognition.onend = () => setListening(false);
    setListening(true); recognition.start();
  }
  const pending = tasks.filter(task => task.status === 'pending');
  return <section className="mt-8 space-y-5">
    <div><p className="text-xs font-semibold uppercase tracking-[0.2em] text-indigo-300">AI task planner</p><h2 className="mt-1 text-2xl font-semibold text-white">What would you like me to do?</h2><p className="mt-2 text-sm text-slate-400">Describe a task. Review the plan, approve it, then confirm each supported action separately.</p></div>
    <form onSubmit={event => void createPlan(event)} className="rounded-3xl border border-white/10 bg-slate-900/80 p-4 sm:p-5">
      <label htmlFor="task-instruction" className="text-sm font-medium text-slate-200">Your instruction</label>
      <textarea id="task-instruction" value={instruction} onChange={event => { setInstruction(event.target.value); setInputMode('text'); }} maxLength={4000} rows={3} required placeholder="Example: Save a note to call my family tomorrow morning." className="mt-2 w-full resize-y rounded-2xl border border-white/10 bg-slate-950 p-4 text-sm text-white outline-none placeholder:text-slate-600 focus:border-indigo-400" />
      <div className="mt-3 flex flex-wrap items-center justify-between gap-3"><span className="text-xs text-slate-500">{instruction.length}/4000 characters</span><div className="flex flex-wrap gap-2"><select aria-label="Voice input language" value={voiceLanguage} onChange={event => setVoiceLanguage(event.target.value as 'bn-BD' | 'en-US')} disabled={busy || listening} className="rounded-xl border border-white/15 bg-slate-950 px-3 py-2 text-sm text-slate-200"><option value="bn-BD">বাংলা</option><option value="en-US">English</option></select><button type="button" onClick={startVoice} disabled={busy || listening} className="rounded-xl border border-white/15 px-3 py-2 text-sm text-slate-200 disabled:opacity-50">{listening ? 'Listening…' : 'Use voice'}</button><button type="submit" disabled={busy || !instruction.trim()} className="rounded-xl bg-indigo-500 px-4 py-2 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Preparing…' : 'Create plan'}</button></div></div>
    </form>
    {message && <p role="status" className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm text-slate-300">{message}</p>}
    <div className="space-y-3"><div className="flex items-center justify-between"><h3 className="font-semibold text-white">Your plans</h3><span className="text-xs text-slate-500">{pending.length} awaiting review</span></div>
      {tasks.length === 0 ? <div className="rounded-2xl border border-dashed border-white/10 p-6 text-center text-sm text-slate-500">Your task plans will appear here.</div> : tasks.map(task => <article key={task.id} className="rounded-2xl border border-white/10 bg-slate-900/70 p-4 sm:p-5">
        <div className="flex flex-wrap items-start justify-between gap-2"><div><h4 className="font-semibold text-white">{task.title}</h4><p className="mt-1 text-sm text-slate-400">{task.summary}</p></div><span className={`rounded-full px-2.5 py-1 text-xs ${task.status === 'pending' ? 'bg-amber-400/10 text-amber-200' : task.status === 'approved' ? 'bg-emerald-400/10 text-emerald-200' : 'bg-white/10 text-slate-300'}`}>{task.status}</span></div>
        <ol className="mt-4 space-y-3">{task.steps.map((step, index) => {
          const execution = executions[`${task.id}:${index}`] ?? task.executions?.find(item => item.stepIndex === index);
          const supported = step.action === 'create_note' || step.action === 'search_web';
          return <li key={index} className="rounded-xl border border-white/10 bg-black/20 p-3"><div className="flex items-start gap-3"><span className="grid size-7 shrink-0 place-items-center rounded-lg bg-indigo-400/15 text-xs text-indigo-200">{index + 1}</span><div className="min-w-0 flex-1"><p className="text-sm font-medium text-white">{step.title}</p><p className="mt-1 text-sm text-slate-400">{step.description}</p>{step.target && <p className="mt-1 break-all text-xs text-slate-500">Target: {step.target}</p>}
            {step.requiresConfirmation && <p className="mt-2 text-xs text-amber-200">Requires your separate confirmation</p>}
            {task.status === 'approved' && supported && !execution && <button type="button" disabled={busy} onClick={() => void executeStep(task, step, index)} className="mt-3 rounded-lg bg-indigo-500 px-3 py-2 text-xs font-semibold text-white disabled:opacity-50">Confirm & run step</button>}
            {task.status === 'approved' && !supported && <p className="mt-3 text-xs text-slate-500">Not available yet: requires Android native integration or a dedicated service.</p>}
            {execution && <div className="mt-3 rounded-lg bg-white/5 p-2 text-xs text-slate-300"><span className="font-semibold">{execution.status}</span>{execution.result?.message && <p className="mt-1">{execution.result.message}</p>}{execution.result?.url && <a className="mt-2 inline-block text-indigo-300 underline" href={execution.result.url} target="_blank" rel="noopener noreferrer">Open search results</a>}</div>}
          </div></div></li>;
        })}</ol>
        {task.clarificationNeeded && <p className="mt-3 rounded-xl bg-amber-400/10 p-3 text-sm text-amber-100">Need more information: {task.clarificationNeeded}</p>}
        {task.status === 'pending' && <div className="mt-4 flex flex-wrap gap-2"><button type="button" disabled={busy} onClick={() => void decide(task, 'approve')} className="rounded-xl bg-emerald-500/90 px-4 py-2 text-sm font-semibold text-white disabled:opacity-40">Approve plan</button><button type="button" disabled={busy} onClick={() => void decide(task, 'cancel')} className="rounded-xl border border-white/15 px-4 py-2 text-sm text-slate-200 disabled:opacity-40">Cancel</button><span className="self-center text-xs text-slate-500">Expires {new Date(task.expiresAt).toLocaleString()}</span></div>}
      </article>)}
    </div>
    <div className="space-y-3"><div><h3 className="font-semibold text-white">Private notes</h3><p className="text-xs text-slate-500">Notes created by confirmed plan steps are visible only to your account.</p></div>
      {notes.length === 0 ? <p className="rounded-xl border border-dashed border-white/10 p-4 text-sm text-slate-500">No saved notes yet.</p> : notes.map(note => <article key={note.id} className="rounded-xl border border-white/10 bg-slate-900/60 p-3"><p className="text-sm font-medium text-white">{note.title}</p><p className="mt-1 text-sm text-slate-400">{note.content}</p><p className="mt-2 text-xs text-slate-600">{new Date(note.createdAt).toLocaleString()}</p></article>)}
    </div>
    <p className="text-xs leading-5 text-slate-500">Execution is limited to private note creation and preparing a web-search link. Search links open only when you tap them. Native Android reminders, SMS composer and app launching require a separate confirmation; SMS is never sent automatically. Duplicate step execution is blocked.</p>
  </section>;
}
