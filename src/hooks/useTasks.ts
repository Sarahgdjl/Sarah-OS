import { useCallback, useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export type Task = {
  id: number
  title: string
  tag: string | null
  priority: 'high' | 'mid' | 'low'
  due_date: string | null
  done: boolean
}

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      const { data, error } = await supabase
        .from('tasks')
        .select('*')
        .order('done')
        .order('created_at', { ascending: false })
      if (error) setError(error.message)
      else setTasks(data as Task[])
      setLoading(false)
    }
    load()
  }, [])

  const addTask = useCallback(async (title: string) => {
    const { data, error } = await supabase
      .from('tasks')
      .insert({ title })
      .select()
      .single()
    if (error) return setError(error.message)
    setTasks(t => [data as Task, ...t])
  }, [])

  const toggleTask = useCallback(async (id: number, done: boolean) => {
    setTasks(t => t.map(x => (x.id === id ? { ...x, done } : x))) // optimistic
    const { error } = await supabase.from('tasks').update({ done }).eq('id', id)
    if (error) {
      setError(error.message)
      setTasks(t => t.map(x => (x.id === id ? { ...x, done: !done } : x))) // revert
    }
  }, [])

  const deleteTask = useCallback(async (id: number) => {
    const { error } = await supabase.from('tasks').delete().eq('id', id)
    if (error) return setError(error.message)
    setTasks(t => t.filter(x => x.id !== id))
  }, [])

  return { tasks, loading, error, addTask, toggleTask, deleteTask }
}