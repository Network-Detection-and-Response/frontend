import type { TopologySummary } from '@/types/topology'

type TopologyKpiStripProps = {
  summary: TopologySummary
}

export function TopologyKpiStrip({ summary }: TopologyKpiStripProps) {
  return (
    <section className="shrink-0 border-b border-border-restrained bg-canvas-sub/50 px-6 py-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex items-center justify-between rounded-xl border border-border-restrained bg-surface-panel/90 px-4 py-2.5 shadow-sm transition-all hover:border-border-violet-glow">
          <div>
            <div className="font-mono text-[10px] tracking-wider text-text-muted uppercase">
              Активные узлы сети
            </div>
            <div className="font-display mt-0.5 text-xl font-bold tracking-tight text-text-primary">
              {summary.activeNodes.toLocaleString('ru-RU')}
            </div>
            <div className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-text-muted">
              <span className="h-1.5 w-1.5 rounded-full bg-accent-rose" />
              <span>
                {summary.endpoints} конечных · {summary.servers} серверов
              </span>
            </div>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-restrained bg-surface-elevated text-accent-rose">
            <span className="material-symbols-outlined text-[18px]">device_hub</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border-restrained bg-surface-panel/90 px-4 py-2.5 shadow-sm transition-all hover:border-border-violet-glow">
          <div>
            <div className="font-mono text-[10px] tracking-wider text-text-muted uppercase">
              Активные соединения
            </div>
            <div className="font-display mt-0.5 text-xl font-bold tracking-tight text-text-primary">
              {summary.activeEdges.toLocaleString('ru-RU')}
            </div>
            <div className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-primary-bright">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-bright" />
              <span>0% потерь · {summary.latency}</span>
            </div>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-restrained bg-surface-elevated text-primary-bright">
            <span className="material-symbols-outlined text-[18px]">speed</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-alert-crit/50 bg-surface-panel/90 px-4 py-2.5 shadow-[inset_0_0_18px_rgb(239_68_68/0.08)] transition-all hover:border-alert-crit/80">
          <div>
            <div className="flex items-center gap-1 font-mono text-[10px] font-bold tracking-wider text-alert-crit uppercase">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-alert-crit" />
              <span>Скомпрометированные хосты</span>
            </div>
            <div className="font-display mt-0.5 flex items-baseline gap-1.5 text-xl font-bold tracking-tight text-alert-crit">
              <span>{String(summary.compromisedCount).padStart(2, '0')}</span>
              <span className="font-mono text-xs font-normal text-text-muted">критических</span>
            </div>
            <div className="mt-0.5 font-mono text-[10px] text-alert-crit">
              {summary.compromisedLabels}
            </div>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-alert-crit/50 bg-alert-crit-bg text-alert-crit">
            <span className="material-symbols-outlined text-[18px]">gpp_maybe</span>
          </div>
        </div>

        <div className="flex items-center justify-between rounded-xl border border-border-restrained bg-surface-panel/90 px-4 py-2.5 shadow-sm transition-all hover:border-primary-violet/40">
          <div>
            <div className="font-mono text-[10px] tracking-wider text-text-muted uppercase">
              Сенсорная сеть
            </div>
            <div className="font-display mt-0.5 text-xl font-bold tracking-tight text-text-primary">
              {summary.sensorsOnline}
            </div>
            <div className="mt-0.5 flex items-center gap-1 font-mono text-[10px] text-primary-bright">
              <span className="h-1.5 w-1.5 rounded-full bg-primary-bright" />
              <span>100% рабочий приём</span>
            </div>
          </div>
          <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-border-restrained bg-surface-elevated text-primary-bright">
            <span className="material-symbols-outlined text-[18px]">podcasts</span>
          </div>
        </div>
      </div>
    </section>
  )
}
