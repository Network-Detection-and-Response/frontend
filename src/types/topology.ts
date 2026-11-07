export type TopologyPort = {
  label: string
  anomalous?: boolean
}

export type TopologyNodeInfo = {
  id: string
  label: string
  ip: string
  mac: string | null
  deviceType: string
  icon: string
  subtitle: string
  isCompromised: boolean
  isTarget?: boolean
  badge?: string
  anomalyScore?: number
  vlan?: string
  inbound?: string
  outbound?: string
  outboundSpike?: string
  ports?: TopologyPort[]
  relatedIncidentIds?: string[]
  alertNote?: string
  recommendedAction?: string
  position: { x: number; y: number }
}

export type TopologyEdgeKind = 'normal' | 'backbone' | 'highspeed' | 'attack'

export type TopologyEdgeInfo = {
  id: string
  source: string
  target: string
  protocol: string
  kind: TopologyEdgeKind
  label?: string
}

export type TopologySummary = {
  activeNodes: number
  endpoints: number
  servers: number
  activeEdges: number
  latency: string
  compromisedCount: number
  compromisedLabels: string
  sensorsOnline: string
}

export type LayoutMode = 'hierarchical' | 'radial' | 'force'
