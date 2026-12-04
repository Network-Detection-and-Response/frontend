import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ActionButton } from '@/components/ui/ActionButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { RecommendationCallout } from '@/components/ui/RecommendationCallout'
import { SeverityBadge } from '@/components/ui/SeverityBadge'
import { StatusBadge } from '@/components/ui/StatusBadge'
import { UnavailableActionNotice } from '@/components/ui/UnavailableActionNotice'
import { cn } from '@/lib/cn'
import {
  ISOLATION_ARCHITECTURE_NOTES,
  ISOLATION_UNAVAILABLE_REASON,
  PCAP_ARCHITECTURE_NOTES,
  PCAP_UNAVAILABLE_REASON,
} from '@/lib/responseActions'
import type { Incident, IncidentStatus } from '@/types/incident'

type IncidentInspectorProps = {
  incident: Incident | null
  onClose: () => void
  onStatusChange: (id: string, status: IncidentStatus) => void
}

/** PATCH allows only these (Backend Cannot set OPEN). */
const patchableStatuses: IncidentStatus[] = [
  'ACKNOWLEDGED',
  'RESOLVED',
  'FALSE_POSITIVE',
]

type NoticeKind = 'isolation' | 'pcap' | null

export function IncidentInspector({
  incident,
  onClose,
  onStatusChange,
}: IncidentInspectorProps) {
  const [notice, setNotice] = useState<NoticeKind>(null)

  if (!incident) {
    return (
      <EmptyState
        icon="description"
        title="Инспектор инцидента"
        description="Выберите строку в журнале, чтобы увидеть вердикт агента, контекст узла и рекомендацию оператору."
        className="min-h-[420px]"
      />
    )
  }

  return (
    <div className="flex flex-col overflow-hidden rounded-xl border border-primary-violet/35 bg-surface-panel shadow-[0_0_24px_-4px_rgb(139_92_246/0.22)]">
      <div className="flex items-center justify-between border-b border-border-restrained bg-canvas-sub p-4">
        <div className="flex items-center gap-2.5">
          <span className="h-2.5 w-2.5 animate-ping rounded-full bg-alert-crit" />
          <h3 className="font-display text-[15px] font-bold tracking-tight text-text-primary">
            Инспектор инцидента
          </h3>
          <span className="rounded border border-primary-violet/30 bg-primary-violet/10 px-2 py-0.5 font-mono text-[11px] font-medium text-primary-bright">
            [{incident.id}]
          </span>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-1.5 text-text-muted transition-colors hover:bg-surface-panel hover:text-text-primary"
          title="Скрыть инспектор"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      </div>

      <div className="flex flex-col gap-3.5 border-b border-border-restrained bg-canvas-sub/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-[20px] text-accent-rose">
              smart_toy
            </span>
            <span className="font-display text-xs font-bold tracking-wider text-text-primary uppercase">
              Агент принятия решений NDR
            </span>
          </div>
          <div className="flex items-center gap-1.5 rounded border border-alert-crit/40 bg-alert-crit-bg px-2.5 py-1 font-mono text-[10px] font-bold text-alert-crit">
            <span className="h-1.5 w-1.5 rounded-full bg-alert-crit" />
            {(incident.mlConfidence * 100).toFixed(1)}% уверенность
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <SeverityBadge severity={incident.severity} pulse={incident.severity === 'CRITICAL'} />
          <StatusBadge status={incident.status} />
          <span className="rounded border border-border-restrained bg-canvas px-2 py-0.5 font-mono text-[10px] text-text-muted">
            {incident.attackClass}
          </span>
        </div>

        <div className="rounded-lg border border-border-restrained bg-canvas p-3.5 text-[12px] leading-relaxed text-text-muted">
          <p>{incident.agentVerdict}</p>
          <p className="mt-2 text-text-primary">{incident.title}</p>
        </div>

        {incident.whyNotFalsePositive ? (
          <div className="flex flex-col gap-1 rounded-lg border border-border-restrained border-l-2 border-l-accent-rose bg-surface-elevated p-3">
            <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold text-accent-rose">
              <span className="material-symbols-outlined text-[14px]">psychology</span>
              <span>Почему это не ложное срабатывание</span>
            </div>
            <p className="text-[11px] leading-relaxed text-text-muted">
              {incident.whyNotFalsePositive}
            </p>
          </div>
        ) : null}

        <RecommendationCallout>{incident.recommendedAction}</RecommendationCallout>

        <div className="grid grid-cols-2 gap-2.5 pt-0.5">
          <ActionButton
            tone="critical"
            icon="link_off"
            title="Показать, почему изоляция недоступна"
            onClick={() => setNotice('isolation')}
          >
            Изоляция (рекомендация)
          </ActionButton>
          <ActionButton
            tone="secondary"
            icon="fingerprint"
            title="Показать, почему PCAP недоступен"
            onClick={() => setNotice('pcap')}
          >
            Снять PCAP
          </ActionButton>
        </div>

        <UnavailableActionNotice
          open={notice === 'isolation'}
          title="Изоляция недоступна"
          reason={ISOLATION_UNAVAILABLE_REASON}
          details={[
            { label: 'Источник', value: incident.srcIp },
            { label: 'Назначение', value: incident.dstIp },
            { label: 'Класс угрозы', value: incident.attackClass },
            { label: 'Severity', value: incident.severity },
            { label: 'Рекомендация', value: incident.recommendedAction },
          ]}
          architectureNotes={ISOLATION_ARCHITECTURE_NOTES}
          onClose={() => setNotice(null)}
        />
        <UnavailableActionNotice
          open={notice === 'pcap'}
          title="Снятие PCAP недоступно"
          reason={PCAP_UNAVAILABLE_REASON}
          details={[
            { label: 'Источник', value: incident.srcIp },
            { label: 'Назначение', value: incident.dstIp },
            { label: 'Инцидент', value: incident.id },
            {
              label: 'Доступно сейчас',
              value: 'Flow-метаданные в журнале / Dashboard, без payload',
            },
          ]}
          architectureNotes={PCAP_ARCHITECTURE_NOTES}
          onClose={() => setNotice(null)}
        />

        <div className="flex flex-wrap gap-1.5">
          <span className="self-center font-mono text-[10px] text-text-faint uppercase">
            Статус:
          </span>
          <span
            className={cn(
              'rounded border px-2 py-1 font-mono text-[10px]',
              incident.status === 'OPEN'
                ? 'border-primary-violet bg-primary-violet/20 text-primary-bright'
                : 'border-border-restrained bg-canvas text-text-faint',
            )}
            title="OPEN нельзя установить через PATCH"
          >
            OPEN
          </span>
          {patchableStatuses.map((status) => (
            <button
              key={status}
              type="button"
              disabled={incident.status === status}
              onClick={() => onStatusChange(incident.id, status)}
              className={cn(
                'rounded border px-2 py-1 font-mono text-[10px] transition-colors',
                incident.status === status
                  ? 'border-primary-violet bg-primary-violet/20 text-primary-bright'
                  : 'border-border-restrained bg-canvas text-text-muted hover:border-primary-violet/40 hover:text-text-primary',
                'disabled:cursor-not-allowed disabled:opacity-60',
              )}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-3 p-4 font-mono text-[12px]">
        <div className="flex items-center justify-between border-b border-border-restrained pb-2.5">
          <span className="font-mono text-[10px] font-semibold tracking-wider text-text-muted uppercase">
            Контекст узла
          </span>
          <span className="font-mono text-[11px] font-medium text-primary-bright">
            {incident.hostName ?? incident.srcLabel ?? incident.srcIp}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5 text-[11px]">
          <div className="flex flex-col rounded-lg border border-border-restrained bg-canvas-sub p-2.5">
            <span className="text-[10px] font-semibold text-text-muted uppercase">ОС</span>
            <span className="mt-0.5 font-semibold text-text-primary">
              {incident.os ?? 'Не указано'}
            </span>
          </div>
          <div className="flex flex-col rounded-lg border border-border-restrained bg-canvas-sub p-2.5">
            <span className="text-[10px] font-semibold text-text-muted uppercase">MAC</span>
            <span className="mt-0.5 font-semibold text-text-primary">
              {incident.srcMac ?? '—'}
            </span>
          </div>
        </div>

        <div className="flex flex-col gap-1.5 rounded-lg border border-border-restrained bg-canvas-sub p-2.5">
          <div className="flex items-center justify-between text-[10px] font-semibold text-text-muted uppercase">
            <span>Источник</span>
            <span>Назначение</span>
          </div>
          <div className="flex items-center justify-between text-[12px] font-bold text-text-primary">
            <span>{incident.srcIp}</span>
            <span className="text-xs text-accent-rose">
              ── {incident.protocol ?? 'TCP'} ──►
            </span>
            <span className="text-alert-crit">
              {incident.dstIp}
              {incident.dstPort ? ` : ${incident.dstPort}` : ''}
            </span>
          </div>
        </div>

        {incident.openPorts?.length ? (
          <div className="flex flex-col gap-1.5 rounded-lg border border-border-restrained bg-canvas-sub p-2.5">
            <span className="text-[10px] font-semibold text-text-muted uppercase">
              Открытые порты
            </span>
            <div className="mt-0.5 flex flex-wrap gap-1.5">
              {incident.openPorts.map((port) => (
                <span
                  key={port.label}
                  className={[
                    'rounded border px-2 py-0.5 text-[10px]',
                    port.anomalous
                      ? 'border-alert-crit/40 bg-alert-crit-bg font-bold text-alert-crit'
                      : 'border-border-restrained bg-surface-elevated text-text-primary',
                  ].join(' ')}
                >
                  {port.label}
                </span>
              ))}
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-2 gap-2.5 text-[11px]">
          <div className="flex flex-col rounded-lg border border-border-restrained bg-canvas-sub p-2.5">
            <span className="text-[10px] font-semibold text-text-muted uppercase">
              Входящий
            </span>
            <span className="mt-0.5 text-[13px] font-bold text-text-primary">
              {incident.inboundThroughput ?? '—'}
            </span>
          </div>
          <div className="flex flex-col rounded-lg border border-accent-rose/40 bg-canvas-sub p-2.5">
            <span className="text-[10px] font-semibold text-accent-rose uppercase">
              Исходящий
            </span>
            <div className="mt-0.5 flex items-baseline gap-1">
              <span className="text-[13px] font-bold text-accent-rose">
                {incident.outboundThroughput ?? '—'}
              </span>
              {incident.outboundSpike ? (
                <span className="text-[9px] font-bold text-alert-crit">
                  ({incident.outboundSpike})
                </span>
              ) : null}
            </div>
          </div>
        </div>

        <div className="mt-0.5 flex items-center justify-between rounded-lg border border-border-restrained bg-canvas p-2.5">
          <div className="flex flex-col">
            <span className="text-[10px] font-semibold text-text-muted uppercase">
              Связи топологии
            </span>
            <span className="mt-0.5 text-[11px] font-medium text-text-primary">
              {incident.topologyPath ?? 'Нет данных'}
            </span>
          </div>
          <Link
            to="/topology"
            className="flex items-center gap-1 text-[11px] font-semibold text-primary-bright transition-colors hover:text-white"
          >
            <span>В топологии</span>
            <span className="material-symbols-outlined text-[13px]">chevron_right</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
