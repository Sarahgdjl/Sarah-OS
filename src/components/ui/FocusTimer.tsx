import { useEffect, useState } from 'react'
import Widget from '@/components/ui/Widget'
import type { FocusApi } from '@/hooks/useFocus'
import type { Module } from '@/hooks/useAcademic'

const fmt = (s: number) =>
  `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

const PRESETS = [25, 45, 60]
const R = 54
const C = 2 * Math.PI * R

export default function FocusTimer({ focus, modules }: { focus: FocusApi; modules: Module[] }) {
  const [minutes, setMinutes] = useState(25)
  const [moduleId, setModuleId] = useState<number | null>(null)
  const { active, remaining, sessions, justDone, error, start, stop } = focus

  const total = active ? active.plannedSec : minutes * 60
  const left = active ? remaining : minutes * 60
  const progress = active ? 1 - left / total : 0

  const todayStr = new Date().toDateString()
  const todayMin = Math.round(
    sessions
      .filter(s => new Date(s.started_at).toDateString() === todayStr)
      .reduce((n, s) => n + s.duration_seconds, 0) / 60,
  )

  // show the countdown in the browser tab
  useEffect(() => {
    document.title = active ? `${fmt(remaining)} · Focus` : "Sarah's OS"
    return () => { document.title = "Sarah's OS" }
  }, [active, remaining])

  return (
    <Widget title="Focus">
      <div className="flex flex-col items-center">
        <div className="relative size-36">
          <svg viewBox="0 0 120 120" className="size-full -rotate-90">
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="6" stroke="var(--line)" />
            <circle cx="60" cy="60" r={R} fill="none" strokeWidth="6" strokeLinecap="round"
                    stroke="var(--accent)" strokeDasharray={C}
                    strokeDashoffset={C * (1 - progress)}
                    style={{ transition: 'stroke-dashoffset .5s linear' }} />
          </svg>
          <span className="absolute inset-0 grid place-items-center font-serif text-3xl text-champagne">
            {fmt(left)}
          </span>
        </div>

        {!active && (
          <>
            <div className="mt-4 flex gap-2">
              {PRESETS.map(m => (
                <button key={m} onClick={() => setMinutes(m)}
                        className={`rounded-full border px-3 py-1 text-sm transition ${
                          minutes === m ? 'border-accent text-accent' : 'border-line text-muted'}`}>
                  {m}
                </button>
              ))}
            </div>
            <select value={moduleId ?? ''} onChange={e => setModuleId(e.target.value ? Number(e.target.value) : null)}
                    className="mt-3 w-full rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ivory outline-none focus:border-accent">
              <option value="">No module</option>
              {modules.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}
            </select>
            <button className="btn-gold mt-4 w-full" onClick={() => start(minutes, moduleId)}>
              Start focus
            </button>
          </>
        )}

        {active && (
          <button onClick={stop}
                  className="mt-5 w-full rounded-xl border border-line px-4 py-2 text-ivory transition hover:border-rose">
            Stop & save
          </button>
        )}

        {justDone && !active && (
          <p className="mt-3 text-sm text-accent">Session complete ✓ saved</p>
        )}
        {error && <p className="mt-3 text-sm text-rose">{error}</p>}
        <p className="mt-4 text-xs text-muted">
          Today: {todayMin} min · sessions under 1 min aren't saved
        </p>
      </div>
    </Widget>
  )
}