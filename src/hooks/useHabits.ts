import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export type Habit = { id: number; name: string; essential: boolean; done: boolean }

// local date as YYYY-MM-DD (avoids UTC date shifting)
const today = () => new Date().toLocaleDateString('en-CA')

export function useHabits() {
  const [habits, setHabits] = useState<Habit[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      const [h, l] = await Promise.all([
        supabase.from('habits').select('id, name, essential').order('created_at'),
        supabase.from('habit_logs').select('habit_id').eq('log_date', today()),
      ])
      if (h.error || l.error) {
        setError((h.error || l.error)!.message)
      } else {
        const doneIds = new Set(l.data.map(x => x.habit_id))
        setHabits(h.data.map(x => ({ ...x, done: doneIds.has(x.id) })))
      }
      setLoading(false)
    }
    load()
  }, [])

  const addHabit = useCallback(async (name: string, essential: boolean) => {
    const { data, error } = await supabase
      .from('habits')
      .insert({ name, essential })
      .select('id, name, essential')
      .single()
    if (error) return setError(error.message)
    setHabits(h => [...h, { ...data, done: false }])
  }, [])

  const toggleHabit = useCallback(async (id: number, done: boolean) => {
    setHabits(h => h.map(x => (x.id === id ? { ...x, done } : x))) // optimistic
    const res = done
      ? await supabase.from('habit_logs').insert({ habit_id: id, log_date: today() })
      : await supabase.from('habit_logs').delete().eq('habit_id', id).eq('log_date', today())
    if (res.error) {
      setError(res.error.message)
      setHabits(h => h.map(x => (x.id === id ? { ...x, done: !done } : x)))
    }
  }, [])

  const deleteHabit = useCallback(async (id: number) => {
    const { error } = await supabase.from('habits').delete().eq('id', id)
    if (error) return setError(error.message)
    setHabits(h => h.filter(x => x.id !== id))
  }, [])

  return { habits, loading, error, addHabit, toggleHabit, deleteHabit }
}