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

export type TrafficPoint = {
  time: string
  inboundPps: number
  outboundPps: number
}

export type ProtocolShare = {
  name: string
  percent: number
  colorClass: string
}

export type TcpFlagShare = {
  name: string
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

export type SensorProbe = {
  id: string
  name: string
  detail: string
  throughput: string
  meta: string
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

export type DashboardMock = {
  kpis: KpiCardData[]
  traffic: TrafficPoint[]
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
  }
  protocols: ProtocolShare[]
  tcpFlags: TcpFlagShare[]
  topologyNodes: TopologyPreviewNode[]
  topologyEdges: TopologyPreviewEdge[]
  topologyAlert: { path: string; note: string }
  agent: AgentHighlight
  incidents: Incident[]
  incidentTotals: { all: number; confirmed: number; falsePositive: number }
  sensors: SensorProbe[]
  sensorsOnlineLabel: string
  sensorsTotalThroughput: string
}
