import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { EmptyState } from '@/components/ui/EmptyState'
import { SeverityBadge } from '@/components/ui/SeverityBadge'
import { StatusBadge } from '@/components/ui/StatusBadge'
import type { Incident } from '@/types/incident'

type FilterKey = 'all' | 'confirmed' | 'falsePositive'

type IncidentsLedgerProps = {
  incidents: Incident[]
  totals: { all: number; confirmed: number; falsePositive: number }
}

export function IncidentsLedger({ incidents, totals }: IncidentsLedgerProps) {
  const [filter, setFilter] = useState<FilterKey>('all')

  const rows = useMemo(() => {
    if (filter === 'falsePositive') {
      return incidents.filter((item) => item.status === 'FALSE_POSITIVE')
    }
    if (filter === 'confirmed') {
      return incidents.filter((item) => item.status !== 'FALSE_POSITIVE')
    }
    return incidents
  }, [filter, incidents])

  const tabs: { key: FilterKey; label: string }[] = [
    { key: 'all', label: `Все инциденты (${totals.all})` },
    { key: 'confirmed', label: `Подтверждённые (${totals.confirmed})` },
    { key: 'falsePositive', label: `Ложные (${totals.falsePositive})` },
  ]

  return (
    <div className="flex h-full flex-col overflow-hidden p-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-restrained pb-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] font-semibold tracking-[0.2em] text-primary-bright uppercase">
              Журнал 01
            </span>
            <span className="rounded-full border border-border-restrained bg-canvas px-2 py-0.5 font-mono text-[10px] text-text-muted">
              GET /incidents
            </span>
          </div>
          <h3 className="font-display text-lg font-bold text-text-primary">
            Последние инциденты и триаж
          </h3>
        </div>

        <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
          <div className="flex items-center rounded-lg border border-border-restrained bg-canvas p-0.5 text-[11px]">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                type="button"
                onClick={() => setFilter(tab.key)}
                className={[
                  'rounded px-2.5 py-1 transition-colors',
                  filter === tab.key
                    ? 'border border-border-violet-glow bg-surface-elevated font-medium text-primary-bright'
                    : 'text-text-faint hover:text-text-primary',
                ].join(' ')}
              >
                {tab.label}
              </button>
            ))}
          </div>
          <Link
            to="/incidents"
            className="flex items-center gap-1 rounded-lg border border-border-restrained bg-surface-elevated px-3 py-1.5 text-xs text-text-primary transition-colors hover:bg-canvas"
          >
            <span className="material-symbols-outlined text-[15px]">open_in_new</span>
            <span>Все инциденты</span>
          </Link>
        </div>
      </div>

      {rows.length === 0 ? (
        <EmptyState
          className="mt-4 min-h-[200px] flex-1"
          icon="shield"
          title="Инцидентов нет"
          description="Список пуст — это нормально при ML_ENABLED=false. Демонстрационные записи не подставляются."
        />
      ) : (
        <div className="custom-scroll mt-3 overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-border-restrained font-mono text-[10px] tracking-widest text-text-faint uppercase">
                <th className="px-3 py-3">Критичность</th>
                <th className="px-3 py-3">Инцидент и вектор</th>
                <th className="px-3 py-3">IP / MAC</th>
                <th className="px-3 py-3">Время</th>
                <th className="px-3 py-3">Статус</th>
                <th className="px-3 py-3 text-right">Действие</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border-restrained/50 text-xs">
              {rows.map((incident) => (
                <tr
                  key={incident.id}
                  className={[
                    'group transition-colors hover:bg-canvas-sub/80',
                    incident.status === 'FALSE_POSITIVE' ? 'opacity-80' : '',
                  ].join(' ')}
                >
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <SeverityBadge
                      severity={incident.severity}
                      pulse={incident.severity === 'CRITICAL'}
                    />
                  </td>
                  <td className="px-3 py-3.5">
                    <div className="font-medium text-text-primary transition-colors group-hover:text-primary-bright">
                      {incident.title}
                    </div>
                    <div className="font-mono text-[11px] text-text-faint">{incident.detail}</div>
                  </td>
                  <td className="px-3 py-3.5 font-mono text-[11px] whitespace-nowrap">
                    <span className="rounded border border-border-restrained bg-canvas px-1.5 py-0.5 text-text-primary">
                      {incident.srcIp}
                    </span>
                    {incident.srcMac || incident.srcLabel ? (
                      <span className="mx-1 text-[10px] text-text-faint">
                        {incident.srcMac ?? `(${incident.srcLabel})`}
                      </span>
                    ) : null}
                    <div
                      className={[
                        'mt-0.5 flex items-center gap-1',
                        incident.severity === 'CRITICAL' ? 'text-alert-crit' : 'text-text-muted',
                      ].join(' ')}
                    >
                      <span>→</span>
                      <span className="font-semibold text-text-primary">{incident.dstIp}</span>
                    </div>
                  </td>
                  <td className="px-3 py-3.5 font-mono text-[11px] whitespace-nowrap text-text-faint">
                    {incident.relativeTime}
                  </td>
                  <td className="px-3 py-3.5 whitespace-nowrap">
                    <StatusBadge status={incident.status} />
                  </td>
                  <td className="px-3 py-3.5 text-right whitespace-nowrap">
                    <Link
                      to="/incidents"
                      className={[
                        'inline-block rounded px-3 py-1 font-mono text-[11px] transition-colors',
                        incident.actionTone === 'critical'
                          ? 'bg-alert-crit font-semibold text-white hover:bg-alert-crit/90'
                          : 'border border-border-restrained bg-surface-elevated text-text-primary hover:bg-canvas',
                      ].join(' ')}
                    >
                      {incident.actionLabel}
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-auto flex items-center justify-between border-t border-border-restrained pt-4 font-mono text-xs text-text-faint">
        <span>
          Показано {rows.length} из {totals.all} инцидентов
        </span>
        <Link to="/incidents" className="text-primary-bright hover:text-white">
          Открыть полный журнал →
        </Link>
      </div>
    </div>
  )
}
