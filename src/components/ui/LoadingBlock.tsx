import { cn } from '@/lib/cn'

type LoadingBlockProps = {
  label?: string
  className?: string
}

export function LoadingBlock({ label = 'Загрузка…', className }: LoadingBlockProps) {
  return (
    <div
      className={cn(
        'flex min-h-[200px] items-center justify-center rounded-xl border border-border-restrained bg-surface-panel/60',
        className,
      )}
    >
      <div className="flex items-center gap-2 font-mono text-sm text-text-muted">
        <span className="h-2 w-2 animate-pulse rounded-full bg-primary-bright" />
        {label}
      </div>
    </div>
  )
}
