import { NavLink, Outlet } from 'react-router-dom'
import { NAV } from '@/lib/nav'

const link = ({ isActive }: { isActive: boolean }) =>
  `flex items-center gap-3 rounded-xl px-3 py-2 text-sm transition ${
    isActive ? 'bg-brand text-ivory border border-line' : 'text-muted hover:text-ivory'
  }`

export default function AppShell() {
  return (
    <div className="flex h-full">
      {/* Desktop sidebar */}
      <aside className="hidden w-60 shrink-0 flex-col border-r border-line bg-surface p-4 md:flex">
        <div className="mb-6 px-3">
          <h2 className="text-2xl text-accent">Sarah's OS</h2>
        </div>
        <nav className="flex flex-col gap-1 overflow-y-auto">
          {NAV.map(({ path, label, icon: Icon }) => (
            <NavLink key={path} to={path} end={path === '/'} className={link}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      <main className="flex-1 overflow-y-auto p-5 pb-24 md:p-10 md:pb-10">
        <Outlet />
      </main>

      {/* Mobile bottom bar (first 5 items; a "More" drawer comes later) */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-line bg-surface/95 py-2 backdrop-blur md:hidden">
        {NAV.slice(0, 5).map(({ path, label, icon: Icon }) => (
          <NavLink key={path} to={path} end={path === '/'}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 text-[11px] ${isActive ? 'text-accent' : 'text-muted'}`}>
            <Icon size={20} /> {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}