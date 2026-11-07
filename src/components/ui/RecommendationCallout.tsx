import { cn } from '@/lib/cn'

type RecommendationCalloutProps = {
  title?: string
  children: string
  className?: string
}

export function RecommendationCallout({
  title = 'Рекомендация оператору',
  children,
  className,
}: RecommendationCalloutProps) {
  return (
    <div
      className={cn(
        'flex items-start gap-2.5 rounded-xl border border-alert-crit/40 bg-alert-crit-bg p-3',
        className,
      )}
    >
      <span className="material-symbols-outlined mt-0.5 text-[18px] text-alert-crit">shield</span>
      <div className="flex flex-col">
        <span className="font-mono text-[10px] font-bold tracking-wider text-alert-crit uppercase">
          {title}
        </span>
        <span className="mt-0.5 text-[11px] leading-snug text-text-primary">{children}</span>
      </div>
    </div>
  )
}
