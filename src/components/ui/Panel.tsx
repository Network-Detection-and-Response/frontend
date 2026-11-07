import type { ReactNode } from 'react'
import { cn } from '@/lib/cn'

type PanelProps = {
  children: ReactNode
  className?: string
  tone?: 'default' | 'critical' | 'accent'
}

const toneClass = {
  default: 'border-border-restrained bg-surface-panel/95 shadow-(--shadow-panel)',
  critical:
    'border-alert-crit/40 bg-surface-panel/95 shadow-[inset_0_0_24px_rgb(239_68_68/0.08)]',
  accent:
    'border-primary-violet/40 bg-surface-panel/95 shadow-[0_4px_30px_rgb(139_92_246/0.12)]',
} as const

export function Panel({ children, className, tone = 'default' }: PanelProps) {
  return (
    <div className={cn('rounded-2xl border', toneClass[tone], className)}>{children}</div>
  )
}
