import { useCallback } from 'react'
import { AgentVerdictPanel } from '@/components/dashboard/AgentVerdictPanel'
import { IncidentsLedger } from '@/components/dashboard/IncidentsLedger'
import { ProtocolBreakdown } from '@/components/dashboard/ProtocolBreakdown'
import { RecentFlowsTable } from '@/components/dashboard/RecentFlowsTable'
import { SensorFleet } from '@/components/dashboard/SensorFleet'
import { TopologyPreview } from '@/components/dashboard/TopologyPreview'
import { TrafficChart } from '@/components/dashboard/TrafficChart'
import {
  DataSourceBadge,
  KpiCard,
  LoadingBlock,
  Panel,
  UnavailableBlock,
} from '@/components/ui'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import { useRealtime } from '@/realtime/RealtimeContext'
import { getDashboardOverview } from '@/services/dashboardService'

export function DashboardPage() {
  const { refreshEpoch } = useRealtime()
  const loader = useCallback(() => getDashboardOverview(), [])
  const { data, source, loading, error, reload } = useAsyncResource(loader, {
    refreshKey: refreshEpoch,
  })

  if (loading && !data) {
    return <LoadingBlock label="Загрузка обзора…" className="min-h-[420px]" />
  }

  if (error || !data) {
    return (
      <Panel className="space-y-3 p-6">
        <p className="font-display text-lg font-semibold text-text-primary">
          Не удалось загрузить обзор
        </p>
        <p className="font-mono text-sm text-text-muted">{error ?? 'Нет данных'}</p>
        <p className="font-mono text-[11px] text-text-faint">
          При ошибке API мок-данные не подставляются автоматически.
        </p>
        <button
          type="button"
          onClick={reload}
          className="rounded-lg border border-border-restrained bg-surface-elevated px-3 py-1.5 font-mono text-xs text-text-primary hover:border-primary-bright/40"
        >
          Повторить
        </button>
      </Panel>
    )
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-end gap-2">
        {data.period ? (
          <span className="font-mono text-[11px] text-text-faint">period={data.period}</span>
        ) : null}
        {source ? <DataSourceBadge source={source} /> : null}
      </div>

      <section className="grid grid-cols-1 items-stretch gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {data.kpis.map((kpi) => (
          <KpiCard key={kpi.id} data={kpi} />
        ))}
      </section>

      <section className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <Panel className="overflow-hidden lg:col-span-8">
          <TrafficChart data={data.traffic} anomaly={data.anomaly} meta={data.trafficMeta} />
          <ProtocolBreakdown protocols={data.protocols} tcpFlags={data.tcpFlags} />
        </Panel>
        <Panel className="lg:col-span-4">
          <TopologyPreview
            nodes={data.topologyNodes}
            edges={data.topologyEdges}
            alert={data.topologyAlert}
          />
        </Panel>
      </section>

      <AgentVerdictPanel agent={data.agent} />

      <section className="grid grid-cols-1 gap-6 pb-2 lg:grid-cols-12">
        <Panel className="overflow-hidden lg:col-span-8">
          <IncidentsLedger incidents={data.incidents} totals={data.incidentTotals} />
          {data.unavailable.recentFlows ? (
            <div className="border-t border-border-restrained px-6 py-4">
              <UnavailableBlock
                title="Recent flows недоступны"
                description="GET /api/v1/flows не ответил. Проверьте Backend и пересоберите стенд после Phase 6."
              />
            </div>
          ) : (
            <RecentFlowsTable flows={data.recentFlows} total={data.recentFlowsTotal} />
          )}
        </Panel>
        <Panel className="lg:col-span-4">
          <SensorFleet
            sensors={data.sensors}
            onlineLabel={data.sensorsOnlineLabel}
            totalThroughput={data.sensorsTotalThroughput}
          />
        </Panel>
      </section>
    </div>
  )
}
