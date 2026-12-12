import { useState, type FormEvent } from 'react'

type Props = {
  placeholder: string
  onAdd: (text: string, core: boolean) => void
  withCore?: boolean
}

export default function QuickAdd({ placeholder, onAdd, withCore = false }: Props) {
  const [text, setText] = useState('')
  const [core, setCore] = useState(false)

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const t = text.trim()
    if (!t) return
    onAdd(t, core)
    setText('')
    setCore(false)
  }

  return (
    <form onSubmit={submit} className="mt-4 flex items-center gap-2">
      <input
        value={text}
        onChange={e => setText(e.target.value)}
        placeholder={placeholder}
        className="min-w-0 flex-1 rounded-xl border border-line bg-surface-2 px-3 py-2 text-sm text-ivory outline-none focus:border-accent"
      />
      {withCore && (
        <label className="flex items-center gap-1 text-xs text-muted">
          <input type="checkbox" checked={core} onChange={e => setCore(e.target.checked)}
                 className="accent-[#C5A15B]" />
          core
        </label>
      )}
      <button className="btn-gold" aria-label="Add">+</button>
    </form>
  )
}