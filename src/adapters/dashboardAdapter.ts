import { adaptIncident, summarizeIncidents } from '@/adapters/incidentsAdapter'
import { adaptTopologyPreview } from '@/adapters/topologyAdapter'
import { formatBytes, formatCompact, formatCount, relativeTimeFromIso } from '@/lib/format'
import type {
  BackendFlowListItem,
  BackendIncident,
  BackendSensorActivity,
  BackendStatsOverview,
  BackendTcpFlags,
  BackendTimeseries,
  BackendTopology,
} from '@/services/apiTypes'
import type {
  DashboardOverview,
  KpiCardData,
  ProtocolShare,
  RecentFlowRow,
  SensorActivity,
  SensorProbe,
  TcpFlagShare,
  TrafficPoint,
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

export function adaptTcpFlags(flags?: BackendTcpFlags | null): TcpFlagShare[] | null {
  if (!flags) return null
  const syn = Number(flags.syn ?? 0)
  const ack = Number(flags.ack ?? 0)
  const rst = Number(flags.rst ?? 0)
  const total = syn + ack + rst
  const pct = (n: number) => (total > 0 ? Math.round((n / total) * 1000) / 10 : 0)
  return [
    { name: 'SYN', count: syn, percent: pct(syn), tone: 'critical' },
    { name: 'ACK', count: ack, percent: pct(ack), tone: 'default' },
    { name: 'RST', count: rst, percent: pct(rst), tone: 'rose' },
  ]
}

function normalizeActivity(raw: string): SensorActivity {
  if (raw === 'active' || raw === 'idle' || raw === 'stale') return raw
  return 'stale'
}

const activityLabel: Record<SensorActivity, string> = {
  active: 'active ≤2м',
  idle: 'idle ≤15м',
  stale: 'stale >15м',
}

export function adaptSensors(sensors?: BackendSensorActivity[] | null): SensorProbe[] | null {
  if (!sensors || sensors.length === 0) return null
  return sensors.map((s) => {
    const activity = normalizeActivity(String(s.activity ?? 'stale'))
    const flowsLast5m = Number(s.flows_last_5m ?? 0)
    return {
      id: s.sensor_id,
      name: s.sensor_id,
      detail: `Последний батч: ${relativeTimeFromIso(s.last_batch_at)}`,
      throughput: `${formatCount(flowsLast5m)} flows / 5м`,
      meta: activityLabel[activity],
      activity,
      lastBatchAt: s.last_batch_at,
      flowsLast5m,
      stressed: activity === 'stale',
    }
  })
}

const mskTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  timeZone: 'Europe/Moscow',
  hour: '2-digit',
  minute: '2-digit',
  hourCycle: 'h23',
})

/** Display bucket labels in MSK; backend timestamps stay UTC. */
export function adaptTimeseries(ts?: BackendTimeseries | null): TrafficPoint[] | null {
  if (!ts?.points?.length) return null
  return ts.points.map((p) => {
    const iso = p.t
    const d = new Date(iso)
    const time = Number.isNaN(d.getTime()) ? iso : mskTimeFormatter.format(d)
    return {
      time,
      flows: Number(p.flows ?? 0),
      packets: Number(p.packets ?? 0),
      bytes: Number(p.bytes ?? 0),
    }
  })
}

export function adaptDashboardKpis(
  overview: BackendStatsOverview,
  nodeCount: number,
  sensors: SensorProbe[] | null,
): KpiCardData[] {
  const bySev = overview.incidents_by_severity ?? {}
  const critical = Number(bySev.CRITICAL ?? 0)
  const high = Number(bySev.HIGH ?? 0)
  const openThreats = critical + high
  const activeSensors = sensors?.filter((s) => s.activity === 'active').length ?? 0
  const sensorHint =
    sensors == null
      ? 'Нет сенсоров в окне 24h'
      : `active ${activeSensors} · всего ${sensors.length} (не «online»)`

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
      footerRight: sensorHint,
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
          ? 'За период инцидентов нет (ML не создаёт записи без атаки выше порога)'
          : `CRITICAL: ${critical} · HIGH: ${high}`,
      footerLeft: `LOW: ${Number(bySev.LOW ?? 0)}`,
      footerRight: `MEDIUM: ${Number(bySev.MEDIUM ?? 0)}`,
    },
    {
      id: 'bytes',
      label: 'Трафик (байты)',
      icon: 'speed',
      value: formatBytes(overview.bytes_total),
      hint: 'Сумма total_bytes за период (не pps)',
      footerLeft: `Flows: ${formatCount(overview.flows_total)}`,
      footerRight: `Packets: ${formatCount(overview.packets_total)}`,
    },
  ]
}

export function adaptRecentFlows(items: BackendFlowListItem[] | null | undefined): RecentFlowRow[] {
  if (!items) return []
  return items.map((item) => ({
    id: item.id,
    observedAt: item.observed_at,
    observedAtLabel: relativeTimeFromIso(item.observed_at),
    srcIp: item.src_ip,
    dstIp: item.dst_ip,
    srcPort: item.src_port,
    dstPort: item.dst_port,
    protocol: item.protocol || 'UNKNOWN',
    packets: item.total_packets,
    bytes: item.total_bytes,
    bytesLabel: formatBytes(item.total_bytes),
  }))
}

export function adaptDashboardOverview(input: {
  stats: BackendStatsOverview
  topology: BackendTopology
  incidents: BackendIncident[]
  incidentsTotal: number
  timeseries?: BackendTimeseries | null
  recentFlows?: BackendFlowListItem[] | null
  recentFlowsTotal?: number
  recentFlowsAvailable?: boolean
}): DashboardOverview {
  const preview = adaptTopologyPreview(input.topology)
  const uiIncidents = input.incidents.map((item) => adaptIncident(item))
  const falsePositive = uiIncidents.filter((i) => i.status === 'FALSE_POSITIVE').length
  const agentIncident = uiIncidents.find(
    (i) => i.severity === 'CRITICAL' || i.severity === 'HIGH',
  )
  const tcpFlags = adaptTcpFlags(input.stats.tcp_flags)
  const sensors = adaptSensors(input.stats.sensors)
  const traffic = adaptTimeseries(input.timeseries ?? null)
  const recentFlows = adaptRecentFlows(input.recentFlows)
  // Explicit opt-in: callers must set recentFlowsAvailable after a successful GET /flows.
  const recentFlowsAvailable = input.recentFlowsAvailable === true
  const trafficFlows = traffic?.reduce((s, p) => s + p.flows, 0) ?? 0
  const trafficPackets = traffic?.reduce((s, p) => s + p.packets, 0) ?? 0
  const trafficBytes = traffic?.reduce((s, p) => s + p.bytes, 0) ?? 0

  const active = sensors?.filter((s) => s.activity === 'active').length ?? 0
  const idle = sensors?.filter((s) => s.activity === 'idle').length ?? 0
  const stale = sensors?.filter((s) => s.activity === 'stale').length ?? 0

  return {
    period: input.stats.period,
    kpis: adaptDashboardKpis(input.stats, input.topology.nodes.length, sensors),
    protocols: adaptProtocols(input.stats),
    traffic,
    trafficMeta: {
      inbound: formatBytes(traffic ? trafficBytes : input.stats.bytes_total),
      inboundPps: traffic
        ? `${formatCount(trafficFlows)} flows / 1h`
        : 'н/д (нет timeseries)',
      outbound: traffic ? `${formatCount(trafficPackets)} pkt / 1h` : 'н/д',
      outboundPps: 'pps недоступен',
    },
    anomaly: null,
    tcpFlags,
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
    recentFlows,
    recentFlowsTotal: input.recentFlowsTotal ?? recentFlows.length,
    sensors,
    sensorsOnlineLabel:
      sensors == null
        ? undefined
        : `${active} active · ${idle} idle · ${stale} stale`,
    sensorsTotalThroughput:
      sensors == null
        ? undefined
        : `${formatCount(sensors.reduce((s, x) => s + x.flowsLast5m, 0))} flows / 5м`,
    unavailable: {
      trafficSeries: traffic == null,
      tcpFlags: tcpFlags == null,
      sensorFleet: sensors == null,
      agentVerdict: agentIncident == null,
      recentFlows: !recentFlowsAvailable,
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
