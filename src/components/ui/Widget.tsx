import type { ReactNode } from 'react'

export default function Widget({
  title, children, className = '', demo = false,
}: { title: string; children: ReactNode; className?: string; demo?: boolean }) {
  return (
    <section className={`card ${className}`}>
      <div className="mb-4 flex items-center justify-between">
        <h3 className="text-xl text-accent">{title}</h3>
        {demo && (
          <span className="rounded-full border border-line px-2 py-0.5 text-[10px] uppercase tracking-wider text-muted">
            demo
          </span>
        )}
      </div>
      {children}
    </section>
  )
}