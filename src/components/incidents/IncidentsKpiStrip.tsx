import type { IncidentsSummary } from '@/types/incident'

type IncidentsKpiStripProps = {
  summary: IncidentsSummary
}

export function IncidentsKpiStrip({ summary }: IncidentsKpiStripProps) {
  return (
    <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
      <div className="relative overflow-hidden rounded-xl border border-border-restrained bg-surface-panel p-4 transition-all hover:border-primary-violet/50">
        <div className="absolute top-0 left-0 h-0.5 w-16 bg-primary-violet" />
        <div className="flex items-start justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            Всего инцидентов
          </span>
          <span className="material-symbols-outlined rounded-lg bg-surface-elevated p-1 text-[17px] text-primary-violet">
            stacked_bar_chart
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-3">
          <span className="font-display text-4xl font-bold tracking-tight text-text-primary">
            {summary.total}
          </span>
        </div>
        <div className="mt-3.5 flex items-center justify-between border-t border-border-restrained pt-2.5 font-mono text-[11px] text-text-muted">
          <span>{summary.open} OPEN</span>
          <span className="font-medium text-text-primary">
            {summary.acknowledged} ACKNOWLEDGED
          </span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-alert-crit/35 bg-surface-panel p-4 shadow-[inset_0_0_24px_rgb(239_68_68/0.08)]">
        <div className="absolute top-0 left-0 h-0.5 w-24 bg-alert-crit" />
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-alert-crit" />
            <span className="font-mono text-[11px] font-bold tracking-wider text-alert-crit uppercase">
              CRITICAL
            </span>
          </div>
        </div>
        <div className="mt-2.5 flex items-baseline gap-3">
          <span className="font-display text-4xl font-bold tracking-tight text-alert-crit">
            {summary.critical}
          </span>
        </div>
        <div className="mt-3.5 border-t border-alert-crit/40 pt-2.5 font-mono text-[11px] text-text-muted">
          По загруженной странице / severity filter
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-border-restrained bg-surface-panel p-4 transition-all hover:border-accent-rose/50">
        <div className="absolute top-0 left-0 h-0.5 w-16 bg-accent-rose" />
        <div className="flex items-start justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            HIGH
          </span>
          <span className="material-symbols-outlined rounded-lg bg-surface-elevated p-1 text-[17px] text-accent-rose">
            crisis_alert
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-3">
          <span className="font-display text-4xl font-bold tracking-tight text-text-primary">
            {summary.high}
          </span>
        </div>
        <div className="mt-3.5 flex items-center justify-between border-t border-border-restrained pt-2.5 font-mono text-[11px] text-text-muted">
          <span>MEDIUM: {summary.medium}</span>
          <span className="font-medium text-text-primary">LOW: {summary.low}</span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-border-restrained bg-surface-panel p-4">
        <div className="absolute top-0 left-0 h-0.5 w-16 bg-text-muted" />
        <div className="flex items-start justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            FALSE_POSITIVE
          </span>
          <span className="material-symbols-outlined rounded-lg bg-surface-elevated p-1 text-[17px] text-text-muted">
            verified_user
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-3">
          <span className="font-display text-4xl font-bold tracking-tight text-text-muted">
            {summary.falsePositive}
          </span>
        </div>
        <div className="mt-3.5 border-t border-border-restrained pt-2.5 font-mono text-[11px] text-text-muted">
          Без фиктивной статистики
        </div>
      </div>
    </section>
  )
}
