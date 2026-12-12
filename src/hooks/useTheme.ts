import { useEffect, useState } from 'react'

export type Theme = 'burgundy' | 'mocha' | 'noir' | 'rose'

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(
    () => (localStorage.getItem('theme') as Theme) || 'burgundy'
  )
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])
  return { theme, setTheme }
}