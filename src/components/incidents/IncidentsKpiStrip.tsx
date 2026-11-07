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
          <span className="rounded border border-primary-violet/30 bg-primary-violet/10 px-2 py-0.5 font-mono text-[11px] font-medium text-primary-bright">
            +4 новых за 1ч
          </span>
        </div>
        <div className="mt-3.5 flex items-center justify-between border-t border-border-restrained pt-2.5 font-mono text-[11px] text-text-muted">
          <span>{summary.open} на рассмотрении</span>
          <span className="font-medium text-text-primary">{summary.acknowledged} локализовано</span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-alert-crit/35 bg-surface-panel p-4 shadow-[inset_0_0_24px_rgb(239_68_68/0.08)]">
        <div className="absolute top-0 left-0 h-0.5 w-24 bg-alert-crit" />
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-1.5">
            <span className="h-2 w-2 animate-ping rounded-full bg-alert-crit" />
            <span className="font-mono text-[11px] font-bold tracking-wider text-alert-crit uppercase">
              Критические угрозы
            </span>
          </div>
          <span className="rounded border border-alert-crit/40 bg-alert-crit-bg px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider text-alert-crit uppercase">
            Рекомендация оператору
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-3">
          <span className="font-display text-4xl font-bold tracking-tight text-alert-crit">
            {String(summary.critical).padStart(2, '0')}
          </span>
          <span className="flex items-center gap-1 font-mono text-[11px] font-medium text-alert-crit">
            <span className="material-symbols-outlined text-[14px]">warning</span>
            Активный C2-маяк
          </span>
        </div>
        <div className="mt-3.5 flex items-center justify-between border-t border-alert-crit/40 pt-2.5 font-mono text-[11px] text-alert-crit/90">
          <span>Сброс TGT Kerberos</span>
          <span className="font-semibold">svchost.exe C2</span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-border-restrained bg-surface-panel p-4 transition-all hover:border-accent-rose/50">
        <div className="absolute top-0 left-0 h-0.5 w-16 bg-accent-rose" />
        <div className="flex items-start justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            Высокая важность
          </span>
          <span className="material-symbols-outlined rounded-lg bg-surface-elevated p-1 text-[17px] text-accent-rose">
            crisis_alert
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-3">
          <span className="font-display text-4xl font-bold tracking-tight text-text-primary">
            {summary.high}
          </span>
          <span className="rounded border border-accent-rose/30 bg-accent-rose/10 px-2 py-0.5 font-mono text-[11px] font-medium text-accent-rose">
            Угроза инфраструктуре
          </span>
        </div>
        <div className="mt-3.5 flex items-center justify-between border-t border-border-restrained pt-2.5 font-mono text-[11px] text-text-muted">
          <span>Проникновение через DMZ</span>
          <span className="font-medium text-text-primary">Разведка портов</span>
        </div>
      </div>

      <div className="relative overflow-hidden rounded-xl border border-border-restrained bg-surface-panel p-4">
        <div className="absolute top-0 left-0 h-0.5 w-16 bg-text-muted" />
        <div className="flex items-start justify-between">
          <span className="font-mono text-[11px] font-semibold tracking-wider text-text-muted uppercase">
            Ложные срабатывания
          </span>
          <span className="material-symbols-outlined rounded-lg bg-surface-elevated p-1 text-[17px] text-text-muted">
            verified_user
          </span>
        </div>
        <div className="mt-2.5 flex items-baseline gap-3">
          <span className="font-display text-4xl font-bold tracking-tight text-text-muted">
            {String(summary.falsePositive).padStart(2, '0')}
          </span>
          <span className="rounded border border-border-restrained bg-surface-elevated px-2 py-0.5 font-mono text-[11px] font-medium text-text-muted">
            Проверено ML
          </span>
        </div>
        <div className="mt-3.5 flex items-center justify-between border-t border-border-restrained pt-2.5 font-mono text-[11px] text-text-muted">
          <span>Шум ночного бэкапа</span>
          <span className="font-semibold text-primary-bright">Whitelist</span>
        </div>
      </div>
    </section>
  )
}
