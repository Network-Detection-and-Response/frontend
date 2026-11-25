import { adaptIncident, summarizeIncidents } from '@/adapters/incidentsAdapter'
import { adaptTopologyPreview } from '@/adapters/topologyAdapter'
import { formatBytes, formatCompact, formatCount } from '@/lib/format'
import type {
  BackendIncident,
  BackendStatsOverview,
  BackendTopology,
} from '@/services/apiTypes'
import type {
  DashboardOverview,
  KpiCardData,
  ProtocolShare,
} from '@/types/dashboard'

const protocolColors = ['bg-primary-violet', 'bg-accent-rose', 'bg-primary-bright/60', 'bg-text-muted']

export function adaptProtocols(overview: BackendStatsOverview): ProtocolShare[] {
  const totalFlows = overview.protocols.reduce((sum, p) => sum + p.flows, 0)
  if (totalFlows <= 0) return []

  return overview.protocols.map((item, index) => ({
    name: item.protocol || 'UNKNOWN',
    percent: Math.round((item.flows / totalFlows) * 1000) / 10,
    colorClass: protocolColors[index % protocolColors.length]!,
  }))
}

export function adaptDashboardKpis(
  overview: BackendStatsOverview,
  nodeCount: number,
): KpiCardData[] {
  const bySev = overview.incidents_by_severity ?? {}
  const critical = Number(bySev.CRITICAL ?? 0)
  const high = Number(bySev.HIGH ?? 0)
  const openThreats = critical + high

  return [
    {
      id: 'flows',
      label: 'Потоки за период',
      icon: 'swap_horiz',
      value: formatCompact(overview.flows_total),
      hint: `Период: ${overview.period}`,
      footerLeft: `Пакеты: ${formatCompact(overview.packets_total)}`,
      footerRight: `Объём: ${formatBytes(overview.bytes_total)}`,
    },
    {
      id: 'nodes',
      label: 'Узлы в топологии',
      icon: 'device_hub',
      value: formatCount(nodeCount),
      hint: 'Наблюдаемые endpoints из flows',
      footerLeft: 'Источник: /topology',
      footerRight: 'Без sensor fleet',
    },
    {
      id: 'threats',
      label: 'Инциденты',
      icon: 'gpp_maybe',
      value: formatCount(overview.incidents_total),
      valueSuffix: openThreats > 0 ? `/ ${openThreats} HIGH+CRIT` : undefined,
      tone: openThreats > 0 ? 'critical' : 'default',
      hint:
        overview.incidents_total === 0
          ? 'ML отключён — инциденты появятся после детекции'
          : `CRITICAL: ${critical} · HIGH: ${high}`,
      footerLeft: `LOW: ${Number(bySev.LOW ?? 0)}`,
      footerRight: `MEDIUM: ${Number(bySev.MEDIUM ?? 0)}`,
    },
    {
      id: 'bytes',
      label: 'Трафик (байты)',
      icon: 'speed',
      value: formatBytes(overview.bytes_total),
      hint: 'Сумма total_bytes за период',
      footerLeft: `Flows: ${formatCount(overview.flows_total)}`,
      footerRight: `Packets: ${formatCount(overview.packets_total)}`,
    },
  ]
}

export function adaptDashboardOverview(input: {
  stats: BackendStatsOverview
  topology: BackendTopology
  incidents: BackendIncident[]
  incidentsTotal: number
}): DashboardOverview {
  const preview = adaptTopologyPreview(input.topology)
  const uiIncidents = input.incidents.map((item) => adaptIncident(item))
  const falsePositive = uiIncidents.filter((i) => i.status === 'FALSE_POSITIVE').length
  const agentIncident = uiIncidents.find(
    (i) => i.severity === 'CRITICAL' || i.severity === 'HIGH',
  )

  return {
    period: input.stats.period,
    kpis: adaptDashboardKpis(input.stats, input.topology.nodes.length),
    protocols: adaptProtocols(input.stats),
    // Backend does not expose time-series PPS — do not invent points.
    traffic: null,
    trafficMeta: {
      inbound: formatBytes(input.stats.bytes_total),
      inboundPps: 'н/д (нет ряда)',
      outbound: 'н/д',
      outboundPps: 'н/д',
    },
    anomaly: null,
    tcpFlags: null,
    topologyNodes: preview.nodes,
    topologyEdges: preview.edges,
    topologyAlert: preview.alert,
    agent: agentIncident
      ? {
          incidentId: agentIncident.id,
          title: agentIncident.title,
          summary: agentIncident.agentVerdict,
          recommendedAction: agentIncident.recommendedAction,
          mlConfidence: agentIncident.mlConfidence,
          severityLabel: agentIncident.severity,
        }
      : null,
    incidents: uiIncidents.slice(0, 8),
    incidentTotals: {
      all: input.incidentsTotal,
      confirmed: Math.max(0, input.incidentsTotal - falsePositive),
      falsePositive,
    },
    sensors: null,
    sensorsOnlineLabel: undefined,
    sensorsTotalThroughput: undefined,
    unavailable: {
      trafficSeries: true,
      tcpFlags: true,
      sensorFleet: true,
      agentVerdict: agentIncident == null,
    },
  }
}

export function emptyIncidentsSummaryFromStats(
  stats: BackendStatsOverview,
): ReturnType<typeof summarizeIncidents> {
  const bySev = stats.incidents_by_severity ?? {}
  return {
    total: stats.incidents_total,
    critical: Number(bySev.CRITICAL ?? 0),
    high: Number(bySev.HIGH ?? 0),
    medium: Number(bySev.MEDIUM ?? 0),
    low: Number(bySev.LOW ?? 0),
    falsePositive: 0,
    open: 0,
    acknowledged: 0,
  }
}
