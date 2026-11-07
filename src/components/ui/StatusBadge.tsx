import type { IncidentStatus } from '@/types/incident'

const labels: Record<IncidentStatus, string> = {
  OPEN: 'Триаж',
  ACKNOWLEDGED: 'Назначен',
  RESOLVED: 'Разрешён',
  FALSE_POSITIVE: 'Ложное сраб.',
}

type StatusBadgeProps = {
  status: IncidentStatus
  labelOverride?: string
}

export function StatusBadge({ status, labelOverride }: StatusBadgeProps) {
  const styles: Record<IncidentStatus, string> = {
    OPEN: 'border-accent-rose/30 text-accent-rose',
    ACKNOWLEDGED: 'border-primary-violet/40 text-primary-bright',
    RESOLVED: 'border-border-restrained text-text-muted',
    FALSE_POSITIVE: 'border-border-restrained text-text-faint',
  }

  return (
    <span
      className={[
        'rounded border bg-canvas px-2 py-0.5 font-mono text-[10px]',
        styles[status],
      ].join(' ')}
    >
      {labelOverride ?? labels[status]}
    </span>
  )
}
