import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ActionButton } from '@/components/ui/ActionButton'
import { EmptyState } from '@/components/ui/EmptyState'
import { RecommendationCallout } from '@/components/ui/RecommendationCallout'
import { SectionEyebrow } from '@/components/ui/SectionEyebrow'
import { SeverityBadge } from '@/components/ui/SeverityBadge'
import { UnavailableActionNotice } from '@/components/ui/UnavailableActionNotice'
import { cn } from '@/lib/cn'
import {
  ISOLATION_ARCHITECTURE_NOTES,
  ISOLATION_UNAVAILABLE_REASON,
  PCAP_ARCHITECTURE_NOTES,
  PCAP_UNAVAILABLE_REASON,
} from '@/lib/responseActions'
import type { Incident } from '@/types/incident'
import type { TopologyNodeInfo } from '@/types/topology'

type NodeInspectorProps = {
  node: TopologyNodeInfo | null
  relatedIncidents: Incident[]
  onClose: () => void
}

type NoticeKind = 'isolation' | 'pcap' | null

export function NodeInspector({ node, relatedIncidents, onClose }: NodeInspectorProps) {
  const [notice, setNotice] = useState<NoticeKind>(null)

  if (!node) {
    return (
      <aside className="flex h-full w-[410px] shrink-0 flex-col border-l border-border-restrained bg-surface-panel/95 backdrop-blur-xl">
        <EmptyState
          icon="hub"
          title="Инспектор узла"
          description="Выберите узел на карте, чтобы увидеть идентификацию, трафик и связанные инциденты."
          className="m-4 min-h-0 flex-1 border-0 bg-transparent"
        />
      </aside>
    )
  }

  return (
    <aside className="flex h-full w-[410px] shrink-0 flex-col border-l border-border-restrained bg-surface-panel/95 shadow-2xl backdrop-blur-xl">
      <div className="custom-scroll flex-1 space-y-5 overflow-y-auto p-6">
        <div className="flex items-center justify-between border-b border-border-restrained pb-3">
          <div className="flex items-center gap-2.5">
            <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-border-violet-glow bg-surface-elevated text-primary-bright">
              <span className="material-symbols-outlined text-[17px]">search_check</span>
            </div>
            <h2 className="font-display text-base font-bold text-text-primary">Инспектор узла</h2>
          </div>
          <div className="flex items-center gap-2">
            <span className="rounded border border-primary-bright/30 bg-primary-violet/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary-bright">
              {node.label}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="p-1 text-text-faint transition-colors hover:text-text-primary"
              title="Закрыть панель"
            >
              <span className="material-symbols-outlined text-[18px]">close</span>
            </button>
          </div>
        </div>

        {node.isCompromised || node.isTarget ? (
          <div className="flex items-start gap-3 rounded-xl border border-alert-crit/60 bg-alert-crit-bg p-3.5 shadow-[0_0_20px_rgb(239_68_68/0.1)]">
            <span className="material-symbols-outlined mt-0.5 shrink-0 text-[22px] text-alert-crit">
              gpp_maybe
            </span>
            <div className="flex flex-col space-y-1">
              <span className="flex items-center gap-1.5 font-mono text-[10px] font-bold tracking-wider text-alert-crit uppercase">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-alert-crit" />
                {node.isCompromised
                  ? 'Скомпрометирован — рекомендация оператору'
                  : 'Цель атаки'}
              </span>
              <span className="font-sans text-xs leading-relaxed text-text-muted">
                {node.alertNote ?? 'Узел отмечен в телеметрии угроз.'}
              </span>
            </div>
          </div>
        ) : null}

        <div className="space-y-2">
          <SectionEyebrow tone="muted">Оборудование и сетевая идентификация</SectionEyebrow>
          <div className="space-y-2 rounded-xl border border-border-restrained bg-canvas/90 p-3 font-mono text-xs">
            <div className="flex items-center justify-between">
              <span className="text-text-faint">Имя устройства:</span>
              <span className="font-semibold text-text-primary">{node.label}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-faint">Тип устройства:</span>
              <span className="text-text-muted">{node.deviceType}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border-restrained/60 pt-2">
              <span className="text-text-faint">IP-адрес:</span>
              <span className="font-bold text-primary-bright">{node.ip}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-faint">MAC-адрес:</span>
              <span className="text-text-primary">{node.mac ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-faint">Node ID:</span>
              <span className="max-w-[200px] truncate text-text-muted" title={node.id}>
                {node.id}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-text-faint">Подсеть / VLAN:</span>
              <span className="text-text-muted">{node.vlan ?? '—'}</span>
            </div>
            <div className="flex items-center justify-between border-t border-border-restrained/60 pt-2">
              <span className="text-text-faint">Текущий статус:</span>
              {node.isCompromised ? (
                <span className="flex items-center gap-1 font-bold text-alert-crit">
                  <span className="h-1.5 w-1.5 animate-ping rounded-full bg-alert-crit" />
                  Аномалия {node.anomalyScore ?? '—'}%
                </span>
              ) : (
                <span className="text-primary-bright">Номинальный</span>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <SectionEyebrow tone="muted">Приём трафика</SectionEyebrow>
          <div className="space-y-3 rounded-xl border border-border-restrained bg-canvas/90 p-3">
            <div className="grid grid-cols-2 gap-2 text-center font-mono">
              <div className="rounded-lg border border-border-restrained bg-surface-panel p-2.5">
                <span className="block text-[9px] text-text-faint uppercase">Входящий</span>
                <span className="font-display text-sm font-bold text-text-primary">
                  {node.inbound ?? '—'}
                </span>
              </div>
              <div
                className={[
                  'rounded-lg border bg-surface-panel p-2.5',
                  node.outboundSpike
                    ? 'border-alert-crit/40'
                    : 'border-border-restrained',
                ].join(' ')}
              >
                <span
                  className={[
                    'block text-[9px] uppercase',
                    node.outboundSpike ? 'font-bold text-alert-crit' : 'text-text-faint',
                  ].join(' ')}
                >
                  Исходящий
                </span>
                <span
                  className={[
                    'font-display text-sm font-bold',
                    node.outboundSpike ? 'text-alert-crit' : 'text-text-primary',
                  ].join(' ')}
                >
                  {node.outbound ?? '—'}
                </span>
                {node.outboundSpike ? (
                  <span className="block text-[9px] font-bold text-alert-crit">
                    {node.outboundSpike}
                  </span>
                ) : null}
              </div>
            </div>

            {node.ports?.length ? (
              <div className="space-y-1.5">
                <div className="flex items-center justify-between font-mono text-[10px]">
                  <span className="text-text-faint">Открытые порты:</span>
                  <span className="font-medium text-accent-rose">
                    {node.ports.length} привязки
                  </span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {node.ports.map((port) => (
                    <span
                      key={port.label}
                      className={[
                        'rounded border px-2 py-0.5 font-mono text-[10px]',
                        port.anomalous
                          ? 'border-alert-crit/50 bg-alert-crit-bg font-bold text-alert-crit'
                          : 'border-border-restrained bg-surface-elevated text-text-muted',
                      ].join(' ')}
                    >
                      {port.label}
                    </span>
                  ))}
                </div>
              </div>
            ) : null}
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <SectionEyebrow tone="muted">Связанные инциденты</SectionEyebrow>
            <span className="font-mono text-[10px] font-bold text-alert-crit">
              {relatedIncidents.length}
            </span>
          </div>
          {relatedIncidents.length === 0 ? (
            <div className="rounded-xl border border-border-restrained bg-canvas/90 p-3 font-mono text-[11px] text-text-faint">
              Нет связанных инцидентов для этого узла
            </div>
          ) : (
            <div className="space-y-2">
              {relatedIncidents.map((incident) => (
                <Link
                  key={incident.id}
                  to="/incidents"
                  className={cn(
                    'flex flex-col gap-1 rounded-xl border bg-canvas/90 p-3 transition-colors',
                    incident.severity === 'CRITICAL'
                      ? 'border-alert-crit/50 hover:border-alert-crit'
                      : 'border-border-restrained hover:border-border-violet-glow',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={cn(
                        'font-mono text-xs font-bold',
                        incident.severity === 'CRITICAL'
                          ? 'text-alert-crit'
                          : 'text-accent-rose',
                      )}
                    >
                      {incident.id}
                    </span>
                    <SeverityBadge severity={incident.severity} />
                  </div>
                  <span className="text-xs font-medium leading-tight text-text-primary">
                    {incident.title}
                  </span>
                  <span className="font-mono text-[10px] text-text-faint">
                    {incident.relativeTime}
                  </span>
                </Link>
              ))}
            </div>
          )}
        </div>

        {node.recommendedAction ? (
          <RecommendationCallout>{node.recommendedAction}</RecommendationCallout>
        ) : null}
      </div>

      <div className="space-y-2.5 border-t border-border-restrained bg-canvas-sub/90 p-5">
        <ActionButton
          tone="critical"
          icon="block"
          fullWidth
          title="Показать, почему изоляция недоступна"
          onClick={() => setNotice('isolation')}
        >
          Изоляция (рекомендация)
        </ActionButton>
        <ActionButton
          tone="secondary"
          icon="terminal"
          fullWidth
          title="Показать, почему PCAP недоступен"
          onClick={() => setNotice('pcap')}
        >
          Снять PCAP-дамп
        </ActionButton>
        <UnavailableActionNotice
          open={notice === 'isolation'}
          title="Изоляция недоступна"
          reason={ISOLATION_UNAVAILABLE_REASON}
          details={[
            { label: 'Узел', value: node.label },
            { label: 'IP', value: node.ip || '—' },
            { label: 'MAC', value: node.mac || '—' },
            {
              label: 'Статус угрозы',
              value: node.isCompromised
                ? 'скомпрометирован'
                : node.isTarget
                  ? 'цель атаки'
                  : 'без флага атаки',
            },
            {
              label: 'Рекомендация',
              value: node.recommendedAction || 'Нет текста рекомендации',
            },
          ]}
          architectureNotes={ISOLATION_ARCHITECTURE_NOTES}
          onClose={() => setNotice(null)}
        />
        <UnavailableActionNotice
          open={notice === 'pcap'}
          title="Снятие PCAP недоступно"
          reason={PCAP_UNAVAILABLE_REASON}
          details={[
            { label: 'Узел', value: node.label },
            { label: 'IP', value: node.ip || '—' },
            {
              label: 'Доступно сейчас',
              value: 'Npcap → Flow metadata → Backend (без сохранения PCAP)',
            },
          ]}
          architectureNotes={PCAP_ARCHITECTURE_NOTES}
          onClose={() => setNotice(null)}
        />
        <div className="pt-1 text-center">
          <Link
            to="/incidents"
            className="inline-flex items-center gap-1 font-mono text-[11px] text-text-faint transition-colors hover:text-primary-bright"
          >
            <span>Перейти к журналу инцидентов</span>
            <span className="material-symbols-outlined text-[13px]">arrow_forward</span>
          </Link>
        </div>
      </div>
    </aside>
  )
}
