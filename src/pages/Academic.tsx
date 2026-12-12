import { useState, type FormEvent } from 'react'
import Widget from '@/components/ui/Widget'
import QuickAdd from '@/components/ui/QuickAdd'
import {
  useAcademic, type Module, type Chapter, type Assessment, type Kind, type Status,
} from '@/hooks/useAcademic'

const daysLeft = (d: string) => {
  const t = new Date()
  t.setHours(0, 0, 0, 0)
  return Math.round((new Date(d + 'T00:00:00').getTime() - t.getTime()) / 86_400_000)
}

const STATUS_STYLE: Record<Status, string> = {
  todo: 'border-line text-muted',
  studied: 'border-rose/50 bg-rose/15 text-rose',
  revised: 'border-accent/50 bg-accent/15 text-accent',
}
const STATUS_LABEL: Record<Status, string> = {
  todo: 'to do', studied: 'studied', revised: 'revised',
}
const KIND_LABEL: Record<Kind, string> = { exam: 'Exam', tp: 'TP', assignment: 'Assignment' }

const Del = ({ onClick }: { onClick: () => void }) => (
  <button onClick={onClick} aria-label="Delete"
          className="ml-auto px-1 text-muted transition hover:text-rose">×</button>
)

function StackBar({ studied, revised }: { studied: number; revised: number }) {
  return (
    <div className="relative h-2 w-full overflow-hidden rounded-full bg-surface-2">
      <div className="absolute inset-y-0 left-0 rounded-full bg-rose/50 transition-all duration-500"
           style={{ width: `${studied}%` }} />
      <div className="absolute inset-y-0 left-0 rounded-full bg-accent transition-all duration-500"
           style={{ width: `${revised}%` }} />
    </div>
  )
}

function AssessmentAdd({ onAdd }: {
  onAdd: (title: string, kind: Kind, date: string | null) => void
}) {
  const [title, setTitle] = useState('')
  const [kind, setKind] = useState<Kind>('exam')
  const [date, setDate] = useState('')

  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return
    onAdd(title.trim(), kind, date || null)
    setTitle('')
    setDate('')
  }
  const field =
    'rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ivory outline-none focus:border-accent'

  return (
    <form onSubmit={submit} className="mt-3 flex flex-wrap items-center gap-2">
      <input value={title} onChange={e => setTitle(e.target.value)}
             placeholder="Exam, TP, assignment…" className={`${field} min-w-0 flex-1`} />
      <select value={kind} onChange={e => setKind(e.target.value as Kind)} className={field}>
        <option value="exam">Exam</option>
        <option value="tp">TP</option>
        <option value="assignment">Assignment</option>
      </select>
      <input type="date" value={date} onChange={e => setDate(e.target.value)}
             className={`${field} [color-scheme:dark]`} />
      <button className="btn-gold" aria-label="Add">+</button>
    </form>
  )
}

type CardProps = {
  mod: Module
  chapters: Chapter[]
  assessments: Assessment[]
  a: ReturnType<typeof useAcademic>
}

function ModuleCard({ mod, chapters, assessments, a }: CardProps) {
  const total = chapters.length
  const studied = total ? Math.round((chapters.filter(c => c.status !== 'todo').length / total) * 100) : 0
  const revised = total ? Math.round((chapters.filter(c => c.status === 'revised').length / total) * 100) : 0
  const sorted = [...assessments].sort((x, y) =>
    (x.due_date ?? '9999').localeCompare(y.due_date ?? '9999'))

  return (
    <section className="card">
      <div className="mb-3 flex items-start gap-2">
        <h3 className="text-2xl text-champagne">{mod.name}</h3>
        <Del onClick={() => { if (confirm(`Delete "${mod.name}" and everything in it?`)) a.deleteModule(mod.id) }} />
      </div>

      <StackBar studied={studied} revised={revised} />
      <p className="mt-2 text-xs text-muted">
        {total === 0 ? 'No chapters yet' : `${studied}% studied · ${revised}% revised`}
      </p>

      <h4 className="mb-2 mt-5 text-xs uppercase tracking-widest text-muted">Chapters</h4>
      <ul className="space-y-2">
        {chapters.map(c => (
          <li key={c.id} className="flex items-center gap-3">
            <button onClick={() => a.cycleChapter(c.id)}
                    className={`w-20 shrink-0 rounded-full border px-2 py-0.5 text-xs transition ${STATUS_STYLE[c.status]}`}>
              {STATUS_LABEL[c.status]}
            </button>
            <span className={c.status === 'revised' ? 'text-muted' : ''}>{c.title}</span>
            <Del onClick={() => a.deleteChapter(c.id)} />
          </li>
        ))}
      </ul>
      <QuickAdd placeholder="New chapter…" onAdd={t => a.addChapter(mod.id, t)} />

      <h4 className="mb-2 mt-6 text-xs uppercase tracking-widest text-muted">Exams & TPs</h4>
      <ul className="space-y-2">
        {sorted.map(x => (
          <li key={x.id} className="flex items-center gap-3">
            <input type="checkbox" checked={x.done}
                   onChange={e => a.toggleAssessment(x.id, e.target.checked)}
                   className="size-4 accent-[#C5A15B]" />
            <span className={x.done ? 'text-muted line-through' : ''}>
              {x.title} <span className="text-xs text-muted">{KIND_LABEL[x.kind]}</span>
            </span>
            {x.due_date && !x.done && (
              <span className="ml-auto rounded-lg bg-brand px-2 py-0.5 text-xs text-ivory">
                {daysLeft(x.due_date) < 0 ? 'overdue' : `${daysLeft(x.due_date)}d`}
              </span>
            )}
            <Del onClick={() => a.deleteAssessment(x.id)} />
          </li>
        ))}
      </ul>
      <AssessmentAdd onAdd={(t, k, d) => a.addAssessment(mod.id, t, k, d)} />
    </section>
  )
}

export default function Academic() {
  const a = useAcademic()
  const totalCh = a.chapters.length
  const revisedPct = totalCh
    ? Math.round((a.chapters.filter(c => c.status === 'revised').length / totalCh) * 100)
    : 0
  const pending = a.assessments.filter(x => !x.done).length

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <h1 className="text-4xl text-champagne md:text-5xl">Academic Center</h1>
        <p className="mt-1 text-muted">Tap a chapter's status to move it: to do → studied → revised.</p>
      </header>

      {a.error && <p className="mb-4 text-sm text-rose">{a.error}</p>}

      <div className="mb-6 grid grid-cols-3 gap-3 md:gap-5">
        {[
          { label: 'Modules', value: a.modules.length },
          { label: 'Revised', value: `${revisedPct}%` },
          { label: 'Pending exams/TPs', value: pending },
        ].map(s => (
          <div key={s.label} className="card text-center">
            <p className="font-serif text-3xl text-accent">{s.value}</p>
            <p className="mt-1 text-xs text-muted">{s.label}</p>
          </div>
        ))}
      </div>

      {a.loading ? (
        <p className="text-muted">Loading…</p>
      ) : (
        <div className="grid gap-5 lg:grid-cols-2">
          {a.modules.map(m => (
            <ModuleCard key={m.id} mod={m} a={a}
              chapters={a.chapters.filter(c => c.module_id === m.id)}
              assessments={a.assessments.filter(x => x.module_id === m.id)} />
          ))}
          <Widget title="Add a module">
            <p className="text-sm text-muted">Name it, then add its chapters and exam dates inside.</p>
            <QuickAdd placeholder="Module name…" onAdd={t => a.addModule(t)} />
          </Widget>
        </div>
      )}
    </div>
  )
}