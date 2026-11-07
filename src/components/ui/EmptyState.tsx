import { cn } from '@/lib/cn'

type EmptyStateProps = {
  icon?: string
  title: string
  description: string
  className?: string
}

export function EmptyState({
  icon = 'inbox',
  title,
  description,
  className,
}: EmptyStateProps) {
  return (
    <div
      className={cn(
        'flex min-h-[240px] flex-col items-center justify-center rounded-xl border border-dashed border-border-restrained bg-surface-panel/60 p-8 text-center',
        className,
      )}
    >
      <span className="material-symbols-outlined mb-3 text-[28px] text-text-faint">{icon}</span>
      <p className="font-display text-sm font-semibold text-text-primary">{title}</p>
      <p className="mt-1 max-w-xs font-mono text-[11px] text-text-muted">{description}</p>
    </div>
  )
}
