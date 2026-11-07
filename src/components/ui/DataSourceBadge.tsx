import { cn } from '@/lib/cn'
import type { DataSource } from '@/services/types'

type DataSourceBadgeProps = {
  source: DataSource
  className?: string
}

export function DataSourceBadge({ source, className }: DataSourceBadgeProps) {
  const mock = source === 'mock'
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium',
        mock
          ? 'border-border-restrained bg-surface-panel text-text-muted'
          : 'border-primary-bright/30 bg-primary-violet/10 text-primary-bright',
        className,
      )}
    >
      <span
        className={cn(
          'h-1.5 w-1.5 rounded-full',
          mock ? 'bg-text-faint' : 'animate-pulse bg-primary-bright',
        )}
      />
      {mock ? 'Мок-данные' : 'API'}
    </span>
  )
}
