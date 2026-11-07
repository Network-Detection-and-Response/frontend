import { useEffect, useMemo, useState } from 'react'
import { IncidentInspector } from '@/components/incidents/IncidentInspector'
import {
  IncidentsFilterBar,
  type EventFilter,
  type SeverityFilter,
  type StatusFilter,
} from '@/components/incidents/IncidentsFilterBar'
import { IncidentsKpiStrip } from '@/components/incidents/IncidentsKpiStrip'
import { IncidentsTable } from '@/components/incidents/IncidentsTable'
import { DataSourceBadge, LoadingBlock, Panel } from '@/components/ui'
import { useAsyncResource } from '@/hooks/useAsyncResource'
import { getIncidents, updateIncidentStatus } from '@/services/incidentsService'
import type { Incident, IncidentStatus } from '@/types/incident'

export function IncidentsPage() {
  const { data, source, loading, error, reload } = useAsyncResource(getIncidents)
  const [incidents, setIncidents] = useState<Incident[]>([])
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [severity, setSeverity] = useState<SeverityFilter>('ALL')
  const [status, setStatus] = useState<StatusFilter>('ALL')
  const [event, setEvent] = useState<EventFilter>('ALL')
  const [srcQuery, setSrcQuery] = useState('')
  const [macQuery, setMacQuery] = useState('')

  useEffect(() => {
    if (!data) return
    setIncidents(data.incidents)
    setSelectedId((prev) => prev ?? data.incidents[0]?.id ?? null)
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
    try {
      const result = await updateIncidentStatus(id, next)
      setIncidents((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: result.data.status } : item)),
      )
    } catch (err) {
      console.error(err)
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

      <section className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        <div className="flex flex-col gap-4 lg:col-span-7">
          <IncidentsTable
            incidents={filtered}
            selectedId={selectedId}
            totalLabel={summary.total}
            onSelect={setSelectedId}
          />
          <div className="flex items-center justify-between rounded-xl border border-border-restrained bg-surface-panel p-3.5 font-mono text-[11px] text-text-muted">
            <div className="flex items-center gap-2.5">
              <span className="material-symbols-outlined text-[17px] text-primary-violet">
                grain
              </span>
              <span>Векторный поток: L2–L7 метаданные сессий</span>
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
