import { Routes, Route } from 'react-router-dom'
import AppShell from '@/components/layout/AppShell'
import PagePlaceholder from '@/components/ui/PagePlaceholder'
import Home from '@/pages/Home'
import Login from '@/pages/Login'
import { NAV } from '@/lib/nav'
import { useTheme } from '@/hooks/useTheme'
import { useAuth } from '@/hooks/useAuth'
import Academic from '@/pages/Academic'

export default function App() {
  useTheme()
  const { session, loading } = useAuth()

  if (loading) return <div className="grid h-full place-items-center text-muted">Loading…</div>
  if (!session) return <Login />

  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Home />} />
        {NAV.filter(n => n.path !== '/').map(({ path, label }) => (
          <Route key={path} path={path} element={<PagePlaceholder title={label} />} />
        ))}
      </Route>

      <Route index element={<Home />} />
<Route path="academic" element={<Academic />} />
{NAV.filter(n => n.path !== '/' && n.path !== '/academic').map(({ path, label }) => (
  <Route key={path} path={path} element={<PagePlaceholder title={label} />} />
))}
    </Routes>
  )
}