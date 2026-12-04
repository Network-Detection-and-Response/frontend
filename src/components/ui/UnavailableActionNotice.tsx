import { ActionButton } from '@/components/ui/ActionButton'
import { Panel } from '@/components/ui/Panel'

export type UnavailableActionDetail = {
  label: string
  value: string
}

type UnavailableActionNoticeProps = {
  open: boolean
  title: string
  reason: string
  details?: UnavailableActionDetail[]
  architectureNotes?: string[]
  onClose: () => void
}

/**
 * Honest advisory panel for actions that cannot be executed on this stand
 * (network isolation, PCAP dump). Never claims success.
 */
export function UnavailableActionNotice({
  open,
  title,
  reason,
  details = [],
  architectureNotes = [],
  onClose,
}: UnavailableActionNoticeProps) {
  if (!open) return null

  return (
    <div role="status" aria-live="polite">
    <Panel className="space-y-3 border-amber-500/40 bg-amber-500/5 p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="space-y-1">
          <p className="font-display text-sm font-semibold text-text-primary">{title}</p>
          <p className="font-mono text-[11px] leading-relaxed text-text-muted">{reason}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded p-1 text-text-faint hover:bg-surface-elevated hover:text-text-primary"
          title="Закрыть"
        >
          <span className="material-symbols-outlined text-[16px]">close</span>
        </button>
      </div>

      {details.length > 0 ? (
        <dl className="grid gap-1.5 rounded-lg border border-border-restrained bg-canvas-sub p-3 font-mono text-[11px]">
          {details.map((item) => (
            <div key={item.label} className="flex items-start justify-between gap-3">
              <dt className="shrink-0 text-text-faint">{item.label}</dt>
              <dd className="text-right text-text-primary">{item.value}</dd>
            </div>
          ))}
        </dl>
      ) : null}

      {architectureNotes.length > 0 ? (
        <div className="space-y-1">
          <p className="font-mono text-[10px] font-semibold tracking-wider text-text-faint uppercase">
            Для будущей реализации
          </p>
          <ul className="list-inside list-disc space-y-0.5 font-mono text-[11px] text-text-muted">
            {architectureNotes.map((note) => (
              <li key={note}>{note}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <ActionButton tone="secondary" onClick={onClose}>
        Понятно
      </ActionButton>
    </Panel>
    </div>
  )
}
