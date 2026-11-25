import { cn } from '@/lib/cn'

type UnavailableBlockProps = {
  title: string
  description: string
  className?: string
}

/** Honest empty placeholder when Backend does not expose the metric. */
export function UnavailableBlock({
  title,
  description,
  className,
}: UnavailableBlockProps) {
  return (
    <div
      className={cn(
        'flex min-h-[160px] flex-col items-center justify-center rounded-xl border border-dashed border-border-restrained bg-canvas/50 p-6 text-center',
        className,
      )}
    >
      <span className="material-symbols-outlined mb-2 text-[22px] text-text-faint">
        info
      </span>
      <p className="font-display text-sm font-semibold text-text-primary">{title}</p>
      <p className="mt-1 max-w-sm font-mono text-[11px] text-text-muted">{description}</p>
    </div>
  )
}
