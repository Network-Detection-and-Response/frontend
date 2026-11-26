import type { Incident } from '@/types/incident'

export type KpiCardData = {
  id: string
  label: string
  icon: string
  value: string
  valueSuffix?: string
  tone?: 'default' | 'critical'
  hint: string
  footerLeft: string
  footerRight: string
}

/** Minute bucket from GET /api/v1/stats/timeseries — not PPS. */
export type TrafficPoint = {
  time: string
  flows: number
  packets: number
  bytes: number
}

export type ProtocolShare = {
  name: string
  percent: number
  colorClass: string
}

export type TcpFlagShare = {
  name: string
  count: number
  percent: number
  tone: 'critical' | 'default' | 'rose' | 'muted'
}

export type TopologyPreviewNode = {
  id: string
  label: string
  short: string
  x: number
  y: number
  radius: number
  compromised?: boolean
  tone: 'violet' | 'bright' | 'muted' | 'critical'
}

export type TopologyPreviewEdge = {
  from: string
  to: string
  attack?: boolean
}

export type SensorActivity = 'active' | 'idle' | 'stale'

export type SensorProbe = {
  id: string
  name: string
  detail: string
  throughput: string
  meta: string
  activity: SensorActivity
  lastBatchAt: string
  flowsLast5m: number
  stressed?: boolean
}

export type AgentHighlight = {
  incidentId: string
  title: string
  summary: string
  recommendedAction: string
  mlConfidence: number
  severityLabel: string
}

export type DashboardUnavailable = {
  trafficSeries: boolean
  tcpFlags: boolean
  sensorFleet: boolean
  agentVerdict: boolean
  recentFlows: boolean
}

export type RecentFlowRow = {
  id: string
  observedAt: string
  observedAtLabel: string
  srcIp: string
  dstIp: string
  srcPort: number
  dstPort: number
  protocol: string
  packets: number
  bytes: number
  bytesLabel: string
}

/** UI model for Dashboard — real API or mock demo mode. */
export type DashboardOverview = {
  period?: string
  kpis: KpiCardData[]
  traffic: TrafficPoint[] | null
  trafficMeta: {
    inbound: string
    inboundPps: string
    outbound: string
    outboundPps: string
  }
  anomaly: {
    timeLabel: string
    peakLabel: string
    note: string
  } | null
  protocols: ProtocolShare[]
  tcpFlags: TcpFlagShare[] | null
  topologyNodes: TopologyPreviewNode[]
  topologyEdges: TopologyPreviewEdge[]
  topologyAlert: { path: string; note: string } | null
  agent: AgentHighlight | null
  incidents: Incident[]
  incidentTotals: { all: number; confirmed: number; falsePositive: number }
  recentFlows: RecentFlowRow[]
  recentFlowsTotal: number
  sensors: SensorProbe[] | null
  sensorsOnlineLabel?: string
  sensorsTotalThroughput?: string
  unavailable: DashboardUnavailable
}

/** @deprecated alias kept for mock typing compatibility */
export type DashboardMock = DashboardOverview
