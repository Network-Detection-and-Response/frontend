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
import { downloadIncidentsCsv } from '@/services/exportService'
import { getIncidents, updateIncidentStatus } from '@/services/incidentsService'
import type { Incident, IncidentStatus } from '@/types/incident'

const PAGE_SIZE = 20

export function IncidentsPage() {
  const { refreshEpoch } = useRealtime()
  const [page, setPage] = useState(1)
  const [severity, setSeverity] = useState<SeverityFilter>('ALL')
  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [event, setEvent] = useState<EventFilter>('ALL')
  const [srcQuery, setSrcQuery] = useState('')
  const [macQuery, setMacQuery] = useState('')
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [statusError, setStatusError] = useState<string | null>(null)
  const [exportError, setExportError] = useState<string | null>(null)
  const [exportInfo, setExportInfo] = useState<string | null>(null)
  const [exporting, setExporting] = useState(false)
  const [updating, setUpdating] = useState(false)
  const [localIncidents, setLocalIncidents] = useState<Incident[] | null>(null)

  const loader = useCallback(
    () =>
      getIncidents({
        page,
        pageSize: PAGE_SIZE,
        severity,
        status,
      }),
    [page, severity, status],
  )
  const { data, source, loading, error, reload } = useAsyncResource(loader, {
    refreshKey: refreshEpoch,
  })

  useEffect(() => {
    if (!data) return
    setLocalIncidents(data.incidents)
    setSelectedId((prev) => {
      if (prev && data.incidents.some((item) => item.id === prev)) return prev
      return data.incidents[0]?.id ?? null
    })
  }, [data])

  useEffect(() => {
    setPage(1)
  }, [severity, status])

  const incidents = localIncidents ?? data?.incidents ?? []

  const filtered = useMemo(() => {
    const src = srcQuery.trim().toLowerCase()
    const mac = macQuery.trim().toLowerCase()

    return incidents.filter((item) => {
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
  }, [event, incidents, macQuery, srcQuery])

  const selected = incidents.find((item) => item.id === selectedId) ?? null
  const summary = data?.summary
  const totalPages = Math.max(1, Math.ceil((data?.total ?? 0) / PAGE_SIZE))

  async function handleStatusChange(id: string, next: IncidentStatus) {
    setStatusError(null)
    setUpdating(true)
    try {
      await updateIncidentStatus(id, next)
      const refreshed = await getIncidents({
        page,
        pageSize: PAGE_SIZE,
        severity,
        status,
      })
      setLocalIncidents(refreshed.data.incidents)
      reload()
    } catch (err) {
      setStatusError(err instanceof Error ? err.message : 'Не удалось обновить статус')
    } finally {
      setUpdating(false)
    }
  }

  async function handleExportCsv() {
    setExportError(null)
    setExportInfo(null)
    setExporting(true)
    try {
      const result = await downloadIncidentsCsv({ severity, status })
      const parts = [
        `Скачан файл ${result.filename}`,
        `строк: ${result.returned}`,
      ]
      if (result.truncated) {
        parts.push('выгрузка обрезана лимитом Backend (макс. 5000)')
      }
      if (event !== 'ALL' || srcQuery.trim() || macQuery.trim()) {
        parts.push(
          'клиентские фильтры event/IP/MAC на CSV не применяются — только severity/status',
        )
      }
      setExportInfo(parts.join(' · '))
    } catch (err) {
      setExportError(
        err instanceof Error ? err.message : 'Не удалось экспортировать CSV',
      )
    } finally {
      setExporting(false)
    }
  }

  if (loading && !data) {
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
        exporting={exporting}
        onSeverityChange={setSeverity}
        onStatusChange={setStatus}
        onEventChange={setEvent}
        onSrcQueryChange={setSrcQuery}
        onMacQueryChange={setMacQuery}
        onExportCsv={handleExportCsv}
      />

      {statusError ? (
        <Panel className="border-alert-crit/40 p-3 font-mono text-[11px] text-alert-crit">
          {statusError}
        </Panel>
      ) : null}
      {exportError ? (
        <Panel className="border-alert-crit/40 p-3 font-mono text-[11px] text-alert-crit">
          {exportError}
        </Panel>
      ) : null}
      {exportInfo ? (
        <Panel className="border-primary-violet/30 p-3 font-mono text-[11px] text-text-muted">
          {exportInfo}
        </Panel>
      ) : null}

      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          {data.total === 0 ? (
            <EmptyState
              icon="shield"
              title="Инцидентов пока нет"
              description="GET /api/v1/incidents вернул total=0. Инциденты появляются только когда ML и Decision Agent подтверждают атаку выше порога. Демо-записи не создаются."
              className="min-h-[320px]"
            />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon="filter_alt"
              title="Нет записей по фильтру"
              description="Серверная пагинация/severity/status вернули страницу, но клиентские фильтры (event/IP/MAC) скрыли все строки."
              className="min-h-[240px]"
            />
          ) : (
            <IncidentsTable
              incidents={filtered}
              selectedId={selectedId}
              totalLabel={data.total}
              source={source}
              onSelect={setSelectedId}
            />
          )}
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border-restrained bg-surface-panel p-3.5 font-mono text-[11px] text-text-muted">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[17px] text-primary-violet">
                grain
              </span>
              <span>
                {updating
                  ? 'Обновление статуса…'
                  : `Backend page ${data.page}/${totalPages} · page_size=${PAGE_SIZE} · total=${data.total}`}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1 || loading}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded border border-border-restrained px-2 py-1 text-text-primary disabled:opacity-40"
              >
                Назад
              </button>
              <button
                type="button"
                disabled={page >= totalPages || loading}
                onClick={() => setPage((p) => p + 1)}
                className="rounded border border-border-restrained px-2 py-1 text-text-primary disabled:opacity-40"
              >
                Далее
              </button>
              {source ? <DataSourceBadge source={source} /> : null}
            </div>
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
