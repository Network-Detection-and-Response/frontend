import { formatCompact, relativeTimeFromIso, shortId } from '@/lib/format'
import type { BackendIncident, BackendIncidentsPage } from '@/services/apiTypes'
import type {
  AttackClass,
  Incident,
  IncidentStatus,
  IncidentsSummary,
  Severity,
} from '@/types/incident'

const severities: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
const statuses: IncidentStatus[] = [
  'OPEN',
  'ACKNOWLEDGED',
  'RESOLVED',
  'FALSE_POSITIVE',
]
const attackClasses: AttackClass[] = [
  'Normal',
  'PortScan',
  'DDoS',
  'BruteForce',
  'Unknown',
]

function asSeverity(value: string): Severity {
  return (severities.includes(value as Severity) ? value : 'LOW') as Severity
}

function asStatus(value: string): IncidentStatus {
  return (
    statuses.includes(value as IncidentStatus) ? value : 'OPEN'
  ) as IncidentStatus
}

function asAttackClass(value: string): AttackClass {
  return (
    attackClasses.includes(value as AttackClass) ? value : 'Unknown'
  ) as AttackClass
}

export function adaptIncident(dto: BackendIncident, now = Date.now()): Incident {
  const severity = asSeverity(dto.severity)
  const status = asStatus(dto.status)
  const attackClass = asAttackClass(dto.attack_class)
  const id = dto.incident_id

  return {
    id,
    title: `${attackClass}: ${dto.src_ip} → ${dto.dst_ip}`,
    detail: dto.agent_verdict || `Класс: ${attackClass}`,
    severity,
    status,
    attackClass,
    srcIp: dto.src_ip,
    srcMac: dto.src_mac,
    dstIp: dto.dst_ip,
    mlConfidence: dto.ml_confidence,
    agentVerdict: dto.agent_verdict || 'Вердикт агента отсутствует',
    recommendedAction:
      dto.recommended_action ||
      'Рекомендация оператору отсутствует (ML отключён или инцидент без вердикта).',
    relativeTime: relativeTimeFromIso(dto.created_at, now),
    actionLabel: 'Открыть',
    actionTone: severity === 'CRITICAL' || severity === 'HIGH' ? 'critical' : 'secondary',
    tag: attackClass !== 'Unknown' ? attackClass : undefined,
    topologyPath: `${dto.src_ip} → ${dto.dst_ip}`,
    protocol: undefined,
  }
}

export function adaptIncidentsPage(
  page: BackendIncidentsPage,
  now = Date.now(),
): { incidents: Incident[]; summary: IncidentsSummary; page: number; pageSize: number; total: number } {
  const incidents = page.items.map((item) => adaptIncident(item, now))
  return {
    incidents,
    summary: summarizeIncidents(incidents, page.total),
    page: page.page,
    pageSize: page.page_size,
    total: page.total,
  }
}

/** Summary from loaded items; total comes from backend pagination. */
export function summarizeIncidents(
  incidents: Incident[],
  totalOverride?: number,
): IncidentsSummary {
  const summary: IncidentsSummary = {
    total: totalOverride ?? incidents.length,
    critical: 0,
    high: 0,
    medium: 0,
    low: 0,
    falsePositive: 0,
    open: 0,
    acknowledged: 0,
  }

  for (const item of incidents) {
    if (item.severity === 'CRITICAL') summary.critical += 1
    if (item.severity === 'HIGH') summary.high += 1
    if (item.severity === 'MEDIUM') summary.medium += 1
    if (item.severity === 'LOW') summary.low += 1
    if (item.status === 'FALSE_POSITIVE') summary.falsePositive += 1
    if (item.status === 'OPEN') summary.open += 1
    if (item.status === 'ACKNOWLEDGED') summary.acknowledged += 1
  }

  return summary
}

export function incidentDisplayId(id: string): string {
  return shortId(id, 8)
}

export function formatIncidentConfidence(value: number): string {
  return `${formatCompact(value * 100)}%`
}
