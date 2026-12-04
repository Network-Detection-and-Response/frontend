import type { IncidentStatus, IncidentsSummary, Severity } from '@/types/incident'

export type SeverityFilter = 'ALL' | Severity
export type StatusFilter = 'ALL' | IncidentStatus
export type EventFilter = 'ALL' | 'CONFIRMED' | 'FALSE_POSITIVE'

type IncidentsFilterBarProps = {
  summary: IncidentsSummary
  severity: SeverityFilter
  status: StatusFilter
  event: EventFilter
  srcQuery: string
  macQuery: string
  exporting?: boolean
  onSeverityChange: (value: SeverityFilter) => void
  onStatusChange: (value: StatusFilter) => void
  onEventChange: (value: EventFilter) => void
  onSrcQueryChange: (value: string) => void
  onMacQueryChange: (value: string) => void
  onExportCsv: () => void
}

export function IncidentsFilterBar({
  summary,
  severity,
  status,
  event,
  srcQuery,
  macQuery,
  exporting = false,
  onSeverityChange,
  onStatusChange,
  onEventChange,
  onSrcQueryChange,
  onMacQueryChange,
  onExportCsv,
}: IncidentsFilterBarProps) {
  const severityTabs: { key: SeverityFilter; label: string; className?: string }[] = [
    { key: 'ALL', label: `Все (${summary.total})` },
    {
      key: 'CRITICAL',
      label: `Критический (${summary.critical})`,
      className: 'text-alert-crit',
    },
    {
      key: 'HIGH',
      label: `Высокий (${summary.high})`,
      className: 'text-accent-rose',
    },
    { key: 'MEDIUM', label: `Средний (${summary.medium})` },
    { key: 'LOW', label: `Низкий (${summary.low})` },
  ]

  return (
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border-restrained bg-surface-panel p-3">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center rounded-lg border border-border-restrained bg-canvas-sub p-0.5">
          {severityTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => onSeverityChange(tab.key)}
              className={[
                'rounded px-2.5 py-1 font-mono text-[11px] font-medium transition-colors',
                severity === tab.key
                  ? 'border-b border-primary-violet bg-surface-elevated text-text-primary shadow-sm'
                  : tab.className ?? 'text-text-muted hover:bg-surface-panel hover:text-text-primary',
              ].join(' ')}
            >
              {tab.key === 'CRITICAL' ? (
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-alert-crit" />
                  {tab.label}
                </span>
              ) : (
                tab.label
              )}
            </button>
          ))}
        </div>

        <div className="hidden h-6 w-px bg-border-restrained sm:block" />

        <select
          value={status}
          onChange={(e) => onStatusChange(e.target.value as StatusFilter)}
          className="cursor-pointer rounded-lg border border-border-restrained bg-canvas-sub py-1 pr-7 pl-2.5 font-mono text-[11px] text-text-primary focus:border-primary-violet focus:outline-none"
        >
          <option value="ALL">Все статусы</option>
          <option value="OPEN">OPEN — триаж</option>
          <option value="ACKNOWLEDGED">ACKNOWLEDGED</option>
          <option value="RESOLVED">RESOLVED</option>
          <option value="FALSE_POSITIVE">FALSE_POSITIVE</option>
        </select>

        <select
          value={event}
          onChange={(e) => onEventChange(e.target.value as EventFilter)}
          className="cursor-pointer rounded-lg border border-border-restrained bg-canvas-sub py-1 pr-7 pl-2.5 font-mono text-[11px] text-text-primary focus:border-primary-violet focus:outline-none"
        >
          <option value="ALL">Все события</option>
          <option value="CONFIRMED">Подтверждённые угрозы</option>
          <option value="FALSE_POSITIVE">Ложные срабатывания</option>
        </select>

        <div className="flex items-center gap-2">
          <input
            value={srcQuery}
            onChange={(e) => onSrcQueryChange(e.target.value)}
            placeholder="Фильтр IP источника/назначения..."
            className="w-44 rounded-lg border border-border-restrained bg-canvas-sub px-2.5 py-1 font-mono text-[11px] text-text-primary placeholder:text-text-faint focus:border-primary-violet focus:outline-none"
          />
          <input
            value={macQuery}
            onChange={(e) => onMacQueryChange(e.target.value)}
            placeholder="MAC: 00:50:56..."
            className="w-36 rounded-lg border border-border-restrained bg-canvas-sub px-2.5 py-1 font-mono text-[11px] text-text-primary placeholder:text-text-faint focus:border-primary-violet focus:outline-none"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          disabled
          title="Массовый триаж не реализован на Backend — только одиночный PATCH статуса"
          className="flex cursor-not-allowed items-center gap-1.5 rounded-lg border border-border-restrained bg-canvas-sub px-3 py-1.5 font-mono text-[11px] text-text-faint opacity-70"
        >
          <span className="material-symbols-outlined text-[14px]">tune</span>
          <span>Массовый триаж</span>
        </button>
        <button
          type="button"
          disabled={exporting}
          onClick={onExportCsv}
          title={
            exporting
              ? 'Формирование CSV…'
              : 'Скачать инциденты из PostgreSQL (фильтры severity/status)'
          }
          className="flex items-center gap-1.5 rounded-lg bg-primary-violet px-3 py-1.5 font-mono text-[11px] font-semibold text-white transition-opacity hover:bg-primary-violet/90 disabled:cursor-wait disabled:opacity-70"
        >
          <span className="material-symbols-outlined text-[14px]">
            {exporting ? 'hourglass_top' : 'download'}
          </span>
          <span>{exporting ? 'Экспорт…' : 'Экспорт CSV'}</span>
        </button>
      </div>
    </section>
  )
}
