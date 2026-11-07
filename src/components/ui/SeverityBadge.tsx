import type { Severity } from '@/types/incident'

const labels: Record<Severity, string> = {
  CRITICAL: 'Критический',
  HIGH: 'Высокий',
  MEDIUM: 'Средний',
  LOW: 'Низкий',
}

type SeverityBadgeProps = {
  severity: Severity
  pulse?: boolean
}

export function SeverityBadge({ severity, pulse = false }: SeverityBadgeProps) {
  const styles: Record<Severity, string> = {
    CRITICAL: 'border-alert-crit/40 bg-alert-crit-bg text-alert-crit',
    HIGH: 'border-accent-rose/40 bg-accent-rose/15 text-accent-rose',
    MEDIUM: 'border-primary-violet/30 bg-primary-violet/20 text-primary-bright',
    LOW: 'border-border-restrained bg-surface-elevated text-text-muted',
  }

  return (
    <span
      className={[
        'inline-flex items-center gap-1.5 rounded border px-2 py-0.5 font-mono text-[10px] font-bold',
        styles[severity],
      ].join(' ')}
    >
      {severity === 'CRITICAL' ? (
        <span
          className={[
            'h-1.5 w-1.5 rounded-full bg-alert-crit',
            pulse ? 'animate-ping' : '',
          ].join(' ')}
        />
      ) : null}
      {labels[severity]}
    </span>
  )
}
