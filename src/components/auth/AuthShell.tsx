import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Panel } from '@/components/ui'

export function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string
  subtitle?: string
  children: ReactNode
}) {
  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4 py-10 text-text-primary">
      <div className="w-full max-w-md space-y-6">
        <div className="flex items-center justify-center gap-3">
          <div className="relative flex h-11 w-11 items-center justify-center overflow-hidden rounded-xl border border-border-violet-glow bg-surface-panel shadow-(--shadow-violet-glow)">
            <div className="absolute inset-0 bg-linear-to-tr from-accent-rose/20 via-primary-violet/20 to-transparent" />
            <span className="material-symbols-outlined relative z-10 text-[22px] text-primary-bright">
              hub
            </span>
          </div>
          <div>
            <Link to="/dashboard" className="font-display text-2xl font-extrabold tracking-wider text-text-primary uppercase">
              NDR
            </Link>
            <div className="font-mono text-[10px] tracking-wider text-text-faint uppercase">
              Сетевое обнаружение и реагирование
            </div>
          </div>
        </div>

        <Panel className="p-6 sm:p-8">
          <h1 className="font-display text-xl font-bold tracking-tight text-text-primary">{title}</h1>
          {subtitle ? (
            <p className="mt-1 font-mono text-xs text-text-faint">{subtitle}</p>
          ) : null}
          <div className="mt-6">{children}</div>
        </Panel>
      </div>
    </div>
  )
}
