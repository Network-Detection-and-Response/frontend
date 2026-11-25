import { EmptyState } from '@/components/ui/EmptyState'
import { SeverityBadge } from '@/components/ui/SeverityBadge'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { DataSource } from '@/services/types'
import type { Incident } from '@/types/incident'

type IncidentsTableProps = {
  incidents: Incident[]
  selectedId: string | null
  totalLabel: number
  source?: DataSource | null
  onSelect: (id: string) => void
}

export function IncidentsTable({
  incidents,
  selectedId,
  totalLabel,
  source,
  onSelect,
}: IncidentsTableProps) {
  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-border-restrained bg-surface-panel">
      <div className="flex items-center justify-between border-b border-border-restrained bg-canvas-sub px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="material-symbols-outlined text-[18px] text-primary-violet">
            security_update_warning
          </span>
          <span className="font-display text-[14px] font-semibold text-text-primary">
            Журнал потока инцидентов
          </span>
          <span className="font-mono text-[10px] text-text-muted">
            {source === 'mock' ? 'Демонстрационный режим' : 'GET /api/v1/incidents'}
          </span>
        </div>
      </div>

      {incidents.length === 0 ? (
        <EmptyState
          className="m-4 min-h-[200px]"
          icon="filter_alt_off"
          title="Нет записей по фильтру"
          description="Измените severity/status или сбросьте поиск IP/MAC."
        />
      ) : (
        <div className="custom-scroll overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border-restrained bg-canvas/60 font-mono text-[11px] tracking-wider text-text-muted uppercase">
                <th className="px-3.5 py-2.5 font-semibold">Важность</th>
                <th className="px-3.5 py-2.5 font-semibold">ID и вектор атаки</th>
                <th className="px-3.5 py-2.5 font-semibold">IP / MAC источника</th>
                <th className="px-3.5 py-2.5 font-semibold">Назначение</th>
                <th className="px-3.5 py-2.5 font-semibold">Время</th>
                <th className="px-3.5 py-2.5 text-right font-semibold">Статус</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-restrained font-mono text-[12px]">
              {incidents.map((incident) => {
                const selected = incident.id === selectedId
                const selectedBorder =
                  incident.severity === 'CRITICAL'
                    ? 'border-l-alert-crit shadow-[inset_0_0_24px_rgb(239_68_68/0.08)]'
                    : incident.severity === 'HIGH'
                      ? 'border-l-accent-rose'
                      : 'border-l-primary-violet/50'
                const hoverBorder =
                  incident.severity === 'CRITICAL'
                    ? 'hover:border-l-alert-crit'
                    : incident.severity === 'HIGH'
                      ? 'hover:border-l-accent-rose'
                      : 'hover:border-l-primary-violet/50'

                return (
                  <tr
                    key={incident.id}
                    onClick={() => onSelect(incident.id)}
                    className={[
                      'cursor-pointer border-l-4 transition-colors',
                      selected
                        ? `bg-surface-elevated ${selectedBorder}`
                        : `border-l-transparent hover:bg-surface-elevated/50 ${hoverBorder}`,
                      incident.status === 'FALSE_POSITIVE' ? 'opacity-85' : '',
                    ].join(' ')}
                  >
                    <td className="px-3.5 py-3.5 whitespace-nowrap">
                      {incident.status === 'FALSE_POSITIVE' ? (
                        <span className="inline-flex items-center rounded border border-border-restrained bg-surface-panel px-2 py-0.5 font-mono text-[10px] font-bold text-text-muted">
                          Ложное сраб.
                        </span>
                      ) : (
                        <SeverityBadge
                          severity={incident.severity}
                          pulse={incident.severity === 'CRITICAL' && selected}
                        />
                      )}
                    </td>
                    <td className="px-3.5 py-3.5">
                      <div className="flex flex-col">
                        <div className="flex items-center gap-1.5">
                          <span className="font-bold text-primary-bright" title={incident.id}>
                            {incident.id.length > 12
                              ? `${incident.id.slice(0, 8)}…`
                              : incident.id}
                          </span>
                          {incident.tag ? (
                            <span className="rounded border border-accent-rose/20 bg-surface-panel px-1 py-0.5 font-mono text-[9px] text-accent-rose">
                              {incident.tag}
                            </span>
                          ) : null}
                        </div>
                        <span className="mt-0.5 max-w-xs truncate text-[11px] font-medium text-text-primary">
                          {incident.title}
                        </span>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span className="font-semibold text-text-primary">{incident.srcIp}</span>
                        <span className="text-[10px] text-text-muted">
                          {incident.srcMac ?? incident.srcLabel ?? '—'}
                        </span>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 whitespace-nowrap">
                      <div className="flex flex-col">
                        <span
                          className={
                            incident.severity === 'CRITICAL'
                              ? 'font-medium text-alert-crit'
                              : 'text-text-primary'
                          }
                        >
                          {incident.dstIp}
                        </span>
                        <span className="text-[10px] text-text-muted">
                          {incident.dstPort
                            ? `Порт ${incident.dstPort}`
                            : (incident.dstLabel ?? '—')}
                        </span>
                      </div>
                    </td>
                    <td className="px-3.5 py-3.5 whitespace-nowrap text-text-muted">
                      {incident.relativeTime}
                    </td>
                    <td className="px-3.5 py-3.5 text-right whitespace-nowrap">
                      <StatusBadge status={incident.status} />
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between border-t border-border-restrained bg-canvas-sub px-4 py-3 font-mono text-[12px]">
        <span className="text-text-muted">
          Показано <strong className="text-text-primary">{incidents.length}</strong> из{' '}
          <strong className="text-text-primary">{totalLabel}</strong> инцидентов
        </span>
        <span className="text-text-faint">
          {source === 'mock' ? 'Клиентская фильтрация · мок' : 'Клиентская фильтрация · API'}
        </span>
      </div>
    </div>
  )
}
