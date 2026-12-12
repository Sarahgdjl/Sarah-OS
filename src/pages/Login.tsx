import { useState, type FormEvent } from 'react'
import { supabase } from '@/lib/supabase'

export default function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    setBusy(true)
    setError('')
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setError(error.message)
    setBusy(false)
  }

  const input =
    'w-full rounded-xl border border-line bg-surface-2 px-4 py-2.5 text-ivory outline-none focus:border-accent'

  return (
    <div className="grid h-full place-items-center p-5">
      <form onSubmit={submit} className="card w-full max-w-sm space-y-4">
        <h1 className="text-center text-4xl text-accent">Sarah's OS</h1>
        <input className={input} type="email" placeholder="Email" value={email}
               onChange={e => setEmail(e.target.value)} required />
        <input className={input} type="password" placeholder="Password" value={password}
               onChange={e => setPassword(e.target.value)} required />
        {error && <p className="text-sm text-rose">{error}</p>}
        <button className="btn-gold w-full" disabled={busy}>
          {busy ? 'Signing in…' : 'Enter'}
        </button>
      </form>
    </div>
  )
}