import { cn } from '@/lib/cn'
import type { DataSource } from '@/services/types'

type DataSourceBadgeProps = {
  source: DataSource
  className?: string
}

export function DataSourceBadge({ source, className }: DataSourceBadgeProps) {
  // «Мок-данные» only in mock mode; API mode shows a quiet live badge.
  if (source === 'mock') {
    return (
      <span
        className={cn(
          'inline-flex items-center gap-1.5 rounded-full border border-border-restrained bg-surface-panel px-2.5 py-0.5 font-mono text-[10px] font-medium text-text-muted',
          className,
        )}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-text-faint" />
        Мок-данные
      </span>
    )
  }

  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border border-primary-bright/30 bg-primary-violet/10 px-2.5 py-0.5 font-mono text-[10px] font-medium text-primary-bright',
        className,
      )}
    >
      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-primary-bright" />
      API
    </span>
  )
}
