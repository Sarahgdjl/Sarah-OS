import { useEffect, useState } from 'react'
import { supabase } from '@/lib/supabase'

export type Status = 'todo' | 'studied' | 'revised'
export type Kind = 'exam' | 'tp' | 'assignment'
export type Module = { id: number; name: string; teacher: string | null }
export type Chapter = { id: number; module_id: number; title: string; status: Status }
export type Assessment = {
  id: number; module_id: number; title: string
  kind: Kind; due_date: string | null; done: boolean
}

const NEXT: Record<Status, Status> = { todo: 'studied', studied: 'revised', revised: 'todo' }

export function useAcademic() {
  const [modules, setModules] = useState<Module[]>([])
  const [chapters, setChapters] = useState<Chapter[]>([])
  const [assessments, setAssessments] = useState<Assessment[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const load = async () => {
      const [m, c, a] = await Promise.all([
        supabase.from('modules').select('id, name, teacher').order('created_at'),
        supabase.from('chapters').select('id, module_id, title, status').order('id'),
        supabase.from('assessments')
          .select('id, module_id, title, kind, due_date, done')
          .order('due_date', { ascending: true, nullsFirst: false }),
      ])
      const err = m.error || c.error || a.error
      if (err) setError(err.message)
      else {
        setModules(m.data as Module[])
        setChapters(c.data as Chapter[])
        setAssessments(a.data as Assessment[])
      }
      setLoading(false)
    }
    load()
  }, [])

  // modules
  const addModule = async (name: string) => {
    const { data, error } = await supabase
      .from('modules').insert({ name }).select('id, name, teacher').single()
    if (error) return setError(error.message)
    setModules(m => [...m, data as Module])
  }
  const deleteModule = async (id: number) => {
    const { error } = await supabase.from('modules').delete().eq('id', id)
    if (error) return setError(error.message)
    setModules(m => m.filter(x => x.id !== id))
    setChapters(c => c.filter(x => x.module_id !== id))
    setAssessments(a => a.filter(x => x.module_id !== id))
  }

  // chapters
  const addChapter = async (module_id: number, title: string) => {
    const { data, error } = await supabase
      .from('chapters').insert({ module_id, title })
      .select('id, module_id, title, status').single()
    if (error) return setError(error.message)
    setChapters(c => [...c, data as Chapter])
  }
  const cycleChapter = async (id: number) => {
    const ch = chapters.find(c => c.id === id)
    if (!ch) return
    const status = NEXT[ch.status]
    setChapters(c => c.map(x => (x.id === id ? { ...x, status } : x)))
    const { error } = await supabase.from('chapters').update({ status }).eq('id', id)
    if (error) {
      setError(error.message)
      setChapters(c => c.map(x => (x.id === id ? { ...x, status: ch.status } : x)))
    }
  }
  const deleteChapter = async (id: number) => {
    const { error } = await supabase.from('chapters').delete().eq('id', id)
    if (error) return setError(error.message)
    setChapters(c => c.filter(x => x.id !== id))
  }

  // assessments
  const addAssessment = async (
    module_id: number, title: string, kind: Kind, due_date: string | null,
  ) => {
    const { data, error } = await supabase
      .from('assessments').insert({ module_id, title, kind, due_date })
      .select('id, module_id, title, kind, due_date, done').single()
    if (error) return setError(error.message)
    setAssessments(a => [...a, data as Assessment])
  }
  const toggleAssessment = async (id: number, done: boolean) => {
    setAssessments(a => a.map(x => (x.id === id ? { ...x, done } : x)))
    const { error } = await supabase.from('assessments').update({ done }).eq('id', id)
    if (error) {
      setError(error.message)
      setAssessments(a => a.map(x => (x.id === id ? { ...x, done: !done } : x)))
    }
  }
  const deleteAssessment = async (id: number) => {
    const { error } = await supabase.from('assessments').delete().eq('id', id)
    if (error) return setError(error.message)
    setAssessments(a => a.filter(x => x.id !== id))
  }

  return {
    modules, chapters, assessments, loading, error,
    addModule, deleteModule, addChapter, cycleChapter, deleteChapter,
    addAssessment, toggleAssessment, deleteAssessment,
  }
}