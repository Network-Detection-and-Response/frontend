import { useCallback, useEffect, useMemo, useState } from 'react'
import { IncidentInspector } from '@/components/incidents/IncidentInspector'
import {
  IncidentsFilterBar,
  type EventFilter,
  type SeverityFilter,
  type StatusFilter,
} from '@/components/incidents/IncidentsFilterBar'
import { IncidentsKpiStrip } from '@/components/incidents/IncidentsKpiStrip'
import { IncidentsTable } from '@/components/incidents/IncidentsTable'
import { DataSourceBadge, EmptyState, LoadingBlock, Panel } from '@/components/ui'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import { useRealtime } from '@/realtime/RealtimeContext'
import { getIncidents, updateIncidentStatus } from '@/services/incidentsService'
import type { Incident, IncidentStatus } from '@/types/incident'

export function IncidentsPage() {
  const { refreshEpoch } = useRealtime()
  const loader = useCallback(() => getIncidents({ page: 1, pageSize: 100 }), [])
  const { data, source, loading, error, reload } = useAsyncResource(loader, {
    refreshKey: refreshEpoch,
  })
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [severity, setSeverity] = useState<SeverityFilter>('ALL')
  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [event, setEvent] = useState<EventFilter>('ALL')
  const [srcQuery, setSrcQuery] = useState('')
  const [macQuery, setMacQuery] = useState('')
  const [statusError, setStatusError] = useState<string | null>(null)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    if (!data) return
    setIncidents(data.incidents)
    setSelectedId((prev) => {
      if (prev && data.incidents.some((item) => item.id === prev)) return prev
      return data.incidents[0]?.id ?? null
    })
  }, [data])

  const filtered = useMemo(() => {
    const src = srcQuery.trim().toLowerCase()
    const mac = macQuery.trim().toLowerCase()

    return incidents.filter((item) => {
      if (severity !== 'ALL' && item.severity !== severity) return false
      if (status !== 'ALL' && item.status !== status) return false
      if (event === 'FALSE_POSITIVE' && item.status !== 'FALSE_POSITIVE') return false
      if (event === 'CONFIRMED' && item.status === 'FALSE_POSITIVE') return false

      if (src) {
        const haystack =
          `${item.srcIp} ${item.dstIp} ${item.srcLabel ?? ''} ${item.dstLabel ?? ''}`.toLowerCase()
        if (!haystack.includes(src)) return false
      }

      if (mac) {
        const macValue = (item.srcMac ?? '').toLowerCase()
        if (!macValue.includes(mac)) return false
      }

      return true
    })
  }, [event, incidents, macQuery, severity, srcQuery, status])

  const selected = incidents.find((item) => item.id === selectedId) ?? null
  const summary = data?.summary

  async function handleStatusChange(id: string, next: IncidentStatus) {
    setStatusError(null)
    setUpdating(true)
    try {
      await updateIncidentStatus(id, next)
      // Refresh from server after PATCH (do not trust only local mutate).
      const refreshed = await getIncidents({ page: 1, pageSize: 100 })
      setIncidents(refreshed.data.incidents)
      reload()
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Не удалось обновить статус')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return <LoadingBlock label="Загрузка инцидентов…" className="min-h-[420px]" />
  }

  if (error || !data || !summary) {
    return (
      <Panel className="space-y-3 p-6">
        <p className="font-display text-lg font-semibold text-text-primary">
          Не удалось загрузить инциденты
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
    <div className="space-y-6">
      <div className="flex items-center justify-end">
        {source ? <DataSourceBadge source={source} /> : null}
      </div>

      <IncidentsKpiStrip summary={summary} />

      <IncidentsFilterBar
        summary={summary}
        severity={severity}
        status={status}
        event={event}
        srcQuery={srcQuery}
        macQuery={macQuery}
        onSeverityChange={setSeverity}
        onStatusChange={setStatus}
        onEventChange={setEvent}
        onSrcQueryChange={setSrcQuery}
        onMacQueryChange={setMacQuery}
      />

      {statusError ? (
        <Panel className="border-alert-crit/40 p-3 font-mono text-[11px] text-alert-crit">
          {statusError}
        </Panel>
      ) : null}

      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          {incidents.length === 0 ? (
            <EmptyState
              icon="shield"
              title="Инцидентов пока нет"
              description="GET /api/v1/incidents вернул total=0. Это ожидаемо без ML. Демонстрационные записи не создаются."
              className="min-h-[320px]"
            />
          ) : (
            <IncidentsTable
              incidents={filtered}
              selectedId={selectedId}
              totalLabel={summary.total}
              source={source}
              onSelect={setSelectedId}
            />
          )}
          <div className="flex items-center justify-between rounded-xl border border-border-restrained bg-surface-panel p-3.5 font-mono text-[11px] text-text-muted">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[17px] text-primary-violet">
                grain
              </span>
              <span>
                {updating
                  ? 'Обновление статуса…'
                  : 'Пагинация Backend: page/page_size · фильтры также на клиенте'}
              </span>
            </div>
            {source ? <DataSourceBadge source={source} /> : null}
          </div>
        </div>

        <div className="lg:col-span-5">
          <IncidentInspector
            incident={selected}
            onClose={() => setSelectedId(null)}
            onStatusChange={handleStatusChange}
          />
        </div>
      </section>
    </div>
  )
}
