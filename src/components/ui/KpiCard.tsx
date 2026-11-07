import { cn } from '@/lib/cn'
import type { KpiCardData } from '@/types/dashboard'

type KpiCardProps = {
  data: KpiCardData
}

export function KpiCard({ data }: KpiCardProps) {
  const critical = data.tone === 'critical'

  return (
    <div
      className={cn(
        'flex flex-col justify-between rounded-2xl border bg-surface-panel/90 p-5 shadow-(--shadow-panel) transition-all duration-200',
        critical
          ? 'relative overflow-hidden border-alert-crit/40 shadow-[inset_0_0_24px_rgb(239_68_68/0.08)] hover:border-alert-crit/60'
          : 'border-border-restrained hover:border-border-violet-glow',
      )}
    >
      <div className="flex items-center justify-between">
        {critical ? (
          <div className="flex items-center gap-1.5 text-alert-crit">
            <span className="h-1.5 w-1.5 animate-ping rounded-full bg-alert-crit" />
            <span className="font-mono text-[11px] font-bold tracking-wider uppercase">
              {data.label}
            </span>
          </div>
        ) : (
          <span className="font-mono text-[11px] tracking-wider text-text-muted uppercase">
            {data.label}
          </span>
        )}
        <span
          className={cn(
            'material-symbols-outlined text-[19px]',
            critical ? 'text-alert-crit' : 'text-primary-bright',
          )}
        >
          {data.icon}
        </span>
      </div>

      <div className="my-3">
        <div
          className={cn(
            'font-display text-3xl font-extrabold tracking-tight lg:text-4xl',
            critical ? 'text-alert-crit' : 'text-text-primary',
          )}
        >
          {data.value}
          {data.valueSuffix ? (
            <span
              className={cn(
                'ml-2 font-mono text-base font-normal',
                critical ? 'font-sans text-text-muted' : 'text-text-faint',
              )}
            >
              {data.valueSuffix}
            </span>
          ) : null}
        </div>
        <div
          className={cn(
            'mt-1 flex items-center gap-1.5 font-mono text-[11px]',
            critical ? 'font-semibold text-alert-crit uppercase' : 'text-primary-bright',
          )}
        >
          <span
            className={cn(
              'h-1.5 w-1.5 rounded-full',
              critical ? 'bg-alert-crit' : 'bg-primary-bright',
            )}
          />
          <span>{data.hint}</span>
        </div>
      </div>

      <div className="flex items-center justify-between border-t border-border-restrained pt-3 font-mono text-[11px] text-text-faint">
        <span>{data.footerLeft}</span>
        <span className={critical ? 'font-bold text-alert-crit' : 'text-primary-bright'}>
          {data.footerRight}
        </span>
      </div>
    </div>
  )
}
