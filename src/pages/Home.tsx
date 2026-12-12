import Widget from '@/components/ui/Widget'
import QuickAdd from '@/components/ui/QuickAdd'
import FocusTimer from '@/components/ui/FocusTimer'
import { useTasks } from '@/hooks/useTasks'
import { useHabits } from '@/hooks/useHabits'
import { useAcademic } from '@/hooks/useAcademic'
import { useFocus } from '@/hooks/useFocus'
import { mainObjective, quote } from '@/lib/demoData'

const greeting = () => {
  const h = new Date().getHours()
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening'
}

const daysTo = (d: string) => {
  const t = new Date()
  t.setHours(0, 0, 0, 0)
  return Math.round((new Date(d + 'T00:00:00').getTime() - t.getTime()) / 86_400_000)
}

function Bar({ value }: { value: number }) {
  return (
    <div className="h-2 w-full overflow-hidden rounded-full bg-surface-2">
      <div
        className="h-full rounded-full bg-accent transition-all duration-500"
        style={{ width: `${value}%` }}
      />
    </div>
  )
}

const Del = ({ onClick }: { onClick: () => void }) => (
  <button
    onClick={onClick}
    aria-label="Delete"
    className="ml-auto px-1 text-muted transition hover:text-rose"
  >
    ×
  </button>
)

export default function Home() {
  const { tasks, loading: tl, error: te, addTask, toggleTask, deleteTask } = useTasks()
  const { habits, loading: hl, error: he, addHabit, toggleHabit, deleteHabit } = useHabits()
  const { assessments, modules } = useAcademic()
  const focus = useFocus()

  // deadlines
  const upcoming = assessments
    .filter(x => !x.done && x.due_date)
    .sort((x, y) => x.due_date!.localeCompare(y.due_date!))
    .slice(0, 4)

  // habits
  const essentials = habits.filter(h => h.essential)
  const essentialsDone = essentials.filter(h => h.done).length
  const habitPct = habits.length
    ? Math.round((habits.filter(h => h.done).length / habits.length) * 100)
    : 0

  // focus hours per weekday (Mon–Sun)
  const weekHours = ['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(d => ({ d, h: 0 }))
  focus.sessions.forEach(s => {
    weekHours[(new Date(s.started_at).getDay() + 6) % 7].h += s.duration_seconds / 3600
  })
  const maxH = Math.max(...weekHours.map(w => w.h), 1)
  const weekTotal = weekHours.reduce((n, w) => n + w.h, 0)

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-8">
        <p className="text-sm uppercase tracking-widest text-muted">
          {new Date().toLocaleDateString('en-GB', {
            weekday: 'long',
            day: 'numeric',
            month: 'long',
          })}
        </p>
        <h1 className="text-4xl text-champagne md:text-5xl">{greeting()}, Sarah</h1>
      </header>

      <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        <Widget title="Current objective" demo className="xl:col-span-2">
          <p className="font-serif text-2xl text-ivory">{mainObjective.title}</p>
          <div className="mt-4 flex items-center gap-3">
            <Bar value={mainObjective.progress} />
            <span className="text-sm text-accent">{mainObjective.progress}%</span>
          </div>
        </Widget>

        <Widget title="Today's note">
          <p className="font-serif text-lg italic text-champagne">"{quote}"</p>
        </Widget>

        <FocusTimer focus={focus} modules={modules} />

        {/* TASKS */}
        <Widget title="Tasks">
          {te && <p className="mb-3 text-sm text-rose">{te}</p>}
          {tl ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : tasks.length === 0 ? (
            <p className="text-sm text-muted">Nothing yet. Add your first task below.</p>
          ) : (
            <ul className="space-y-3">
              {tasks.map(t => (
                <li key={t.id} className="flex items-start gap-3">
                  <input
                    type="checkbox"
                    checked={t.done}
                    onChange={e => toggleTask(t.id, e.target.checked)}
                    className="mt-1 size-4 accent-[#C5A15B]"
                  />
                  <span className={t.done ? 'text-muted line-through' : ''}>{t.title}</span>
                  <Del onClick={() => deleteTask(t.id)} />
                </li>
              ))}
            </ul>
          )}
          <QuickAdd placeholder="New task…" onAdd={text => addTask(text)} />
        </Widget>

        {/* HABITS */}
        <Widget title="Habits">
          {he && <p className="mb-3 text-sm text-rose">{he}</p>}
          {hl ? (
            <p className="text-sm text-muted">Loading…</p>
          ) : habits.length === 0 ? (
            <p className="text-sm text-muted">
              No habits yet. Add a few and tick "core" on the 2–3 that define a good-enough day.
            </p>
          ) : (
            <>
              <ul className="space-y-3">
                {habits.map(h => (
                  <li key={h.id} className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={h.done}
                      onChange={e => toggleHabit(h.id, e.target.checked)}
                      className="size-4 accent-[#C5A15B]"
                    />
                    <span className={h.done ? 'text-muted line-through' : ''}>{h.name}</span>
                    {h.essential && <span className="text-xs text-accent">core</span>}
                    <Del onClick={() => deleteHabit(h.id)} />
                  </li>
                ))}
              </ul>
              <div className="mt-5 space-y-2">
                <Bar value={habitPct} />
                <p className="text-sm text-muted">
                  {essentials.length === 0
                    ? 'Mark 2–3 habits as core to set your minimum viable day.'
                    : essentialsDone === essentials.length
                      ? 'Minimum viable day: done ✓ Anything extra is a bonus.'
                      : `Minimum viable day: ${essentialsDone}/${essentials.length} core habits`}
                </p>
              </div>
            </>
          )}
          <QuickAdd
            placeholder="New habit…"
            withCore
            onAdd={(text, core) => addHabit(text, core)}
          />
        </Widget>

        {/* DEADLINES */}
        <Widget title="Deadlines">
          {upcoming.length === 0 ? (
            <p className="text-sm text-muted">No upcoming exams or TPs. Add some in Academic.</p>
          ) : (
            <ul className="space-y-4">
              {upcoming.map(x => (
                <li key={x.id} className="flex items-center justify-between gap-4">
                  <span>
                    {x.title}
                    <span className="block text-xs text-muted">
                      {modules.find(m => m.id === x.module_id)?.name}
                    </span>
                  </span>
                  <span className="rounded-lg bg-brand px-2.5 py-1 text-sm text-ivory">
                    {daysTo(x.due_date!) < 0 ? 'overdue' : `${daysTo(x.due_date!)}d`}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Widget>

        {/* FOCUS HOURS */}
        <Widget title="Focus hours this week" className="xl:col-span-2">
          <div className="flex h-32 items-end gap-3">
            {weekHours.map((w, i) => (
              <div
                key={i}
                className="flex h-full flex-1 flex-col items-center justify-end gap-2"
              >
                {w.h > 0 && <span className="text-[10px] text-muted">{w.h.toFixed(1)}</span>}
                <div
                  className="w-full rounded-t-md bg-accent/80"
                  style={{ height: `${(w.h / maxH) * 80}%`, minHeight: 4 }}
                />
                <span className="text-xs text-muted">{w.d}</span>
              </div>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">{weekTotal.toFixed(1)} h total this week</p>
        </Widget>

        <Widget title="Vision">
          <div className="flex h-32 items-center justify-center rounded-xl border border-dashed border-line text-sm text-muted">
            Your vision board preview lands here
          </div>
        </Widget>
      </div>
    </div>
  )
}