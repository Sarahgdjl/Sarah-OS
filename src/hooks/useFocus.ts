import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export type Session = {
  id: number
  module_id: number | null
  started_at: string
  duration_seconds: number
}
type Active = { startedAt: number; plannedSec: number; moduleId: number | null }

const KEY = 'focus-active'

const readActive = (): Active | null => {
  try {
    const v = localStorage.getItem(KEY)
    return v ? (JSON.parse(v) as Active) : null
  } catch { return null }
}
const writeActive = (a: Active | null) => {
  try {
    if (a) localStorage.setItem(KEY, JSON.stringify(a))
    else localStorage.removeItem(KEY)
  } catch { /* storage unavailable: timer still works, just not across refresh */ }
}

// Monday 00:00 local time
const weekStart = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7))
  return d
}

export function useFocus() {
  const [active, setActive] = useState<Active | null>(readActive)
  const [now, setNow] = useState(() => Date.now())
  const [sessions, setSessions] = useState<Session[]>([])
  const [error, setError] = useState('')
  const [justDone, setJustDone] = useState(false)

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from('focus_sessions')
        .select('id, module_id, started_at, duration_seconds')
        .gte('started_at', weekStart().toISOString())
        .order('started_at')
      if (error) setError(error.message)
      else setSessions(data as Session[])
    }
    load()
  }, [])

  const finish = useCallback(async (a: Active) => {
    writeActive(null)
    setActive(null)
    const seconds = Math.min(Math.round((Date.now() - a.startedAt) / 1000), a.plannedSec)
    if (seconds < 60) return // too short to count
    const { data, error } = await supabase
      .from('focus_sessions')
      .insert({
        module_id: a.moduleId,
        started_at: new Date(a.startedAt).toISOString(),
        duration_seconds: seconds,
      })
      .select('id, module_id, started_at, duration_seconds')
      .single()
    if (error) return setError(error.message)
    setSessions(s => [...s, data as Session])
  }, [])

  useEffect(() => {
    if (!active) return
    const id = setInterval(() => {
      const t = Date.now()
      setNow(t)
      if (t >= active.startedAt + active.plannedSec * 1000) {
        finish(active)
        setJustDone(true)
      }
    }, 500)
    return () => clearInterval(id)
  }, [active, finish])

  const start = (minutes: number, moduleId: number | null) => {
    const a: Active = { startedAt: Date.now(), plannedSec: minutes * 60, moduleId }
    writeActive(a)
    setActive(a)
    setNow(Date.now())
    setJustDone(false)
    setError('')
  }

  const stop = () => { if (active) finish(active) }

  const remaining = active
    ? Math.max(0, Math.ceil((active.startedAt + active.plannedSec * 1000 - now) / 1000))
    : 0

  return { active, remaining, sessions, error, justDone, start, stop }
}

export type FocusApi = ReturnType<typeof useFocus>