import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ActionButton } from '@/components/ui/ActionButton'
import { Panel } from '@/components/ui/Panel'
import { RecommendationCallout } from '@/components/ui/RecommendationCallout'
import { UnavailableActionNotice } from '@/components/ui/UnavailableActionNotice'
import { UnavailableBlock } from '@/components/ui/UnavailableBlock'
import {
  ISOLATION_ARCHITECTURE_NOTES,
  ISOLATION_UNAVAILABLE_REASON,
} from '@/lib/responseActions'
import type { AgentHighlight } from '@/types/dashboard'

type AgentVerdictPanelProps = {
  agent: AgentHighlight | null
}

export function AgentVerdictPanel({ agent }: AgentVerdictPanelProps) {
  const [showIsolationNotice, setShowIsolationNotice] = useState(false)

  if (!agent) {
    return (
      <Panel className="p-6">
        <UnavailableBlock
          title="Вердикт агента недоступен"
          description="Нет инцидентов HIGH/CRITICAL за текущую выборку. Вердикт агента появляется после реального инцидента от ML + Decision Agent."
        />
      </Panel>
    )
  }

  return (
    <Panel tone="accent" className="relative overflow-hidden p-6">
      <div className="pointer-events-none absolute top-0 right-0 h-full w-80 bg-linear-to-l from-primary-violet/10 via-accent-rose/5 to-transparent" />

      <div className="relative z-10 flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
        <div className="max-w-3xl space-y-2">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-full border border-primary-bright/40 bg-primary-violet/20 px-2.5 py-0.5 font-mono text-[11px] font-bold text-primary-bright">
              <span className="material-symbols-outlined text-[14px]">smart_toy</span>
              <span>Агент принятия решений</span>
            </div>
            <span className="flex items-center gap-1 rounded border border-alert-crit/40 bg-alert-crit-bg px-2 py-0.5 font-mono text-[10px] font-bold text-alert-crit uppercase">
              <span className="h-1.5 w-1.5 animate-ping rounded-full bg-alert-crit" />
              {agent.severityLabel}
            </span>
            <span className="font-mono text-xs text-text-faint">
              ID: <strong className="text-text-primary">{agent.incidentId}</strong>
            </span>
            <span className="rounded border border-primary-bright/20 bg-primary-bright/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-primary-bright">
              Уверенность модели: {(agent.mlConfidence * 100).toFixed(1)}%
            </span>
          </div>

          <h4 className="font-display text-lg font-bold tracking-tight text-text-primary">
            {agent.title}
          </h4>
          <p className="font-sans text-xs leading-relaxed text-text-muted">{agent.summary}</p>
          <RecommendationCallout>{agent.recommendedAction}</RecommendationCallout>
        </div>

        <div className="flex shrink-0 flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <ActionButton
            tone="critical"
            icon="block"
            title="Показать, почему изоляция недоступна"
            onClick={() => setShowIsolationNotice(true)}
          >
            Изоляция (рекомендация)
          </ActionButton>
          <Link
            to="/incidents"
            className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-border-restrained bg-surface-elevated px-3.5 py-2 font-mono text-xs font-semibold text-text-primary transition-all hover:border-primary-bright/40 hover:bg-canvas"
          >
            <span className="material-symbols-outlined text-[16px]">terminal</span>
            К журналу инцидентов
          </Link>
        </div>
      </div>

      <div className="relative z-10 mt-4">
        <UnavailableActionNotice
          open={showIsolationNotice}
          title="Изоляция недоступна"
          reason={ISOLATION_UNAVAILABLE_REASON}
          details={[
            { label: 'Инцидент', value: agent.incidentId },
            { label: 'Severity', value: agent.severityLabel },
            {
              label: 'Уверенность ML',
              value: `${(agent.mlConfidence * 100).toFixed(1)}%`,
            },
            { label: 'Рекомендация', value: agent.recommendedAction },
          ]}
          architectureNotes={ISOLATION_ARCHITECTURE_NOTES}
          onClose={() => setShowIsolationNotice(false)}
        />
      </div>
    </Panel>
  )
}
