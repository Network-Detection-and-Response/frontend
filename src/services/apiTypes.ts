/** Backend DTOs (snake_case) under `{ data: ... }` envelope. */

export type BackendSeverity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export type BackendIncidentStatus =
  | 'OPEN'
  | 'ACKNOWLEDGED'
  | 'RESOLVED'
  | 'FALSE_POSITIVE'

export type BackendProtocolStat = {
  protocol: string
  flows: number
  bytes: number
  packets: number
}

export type BackendTcpFlags = {
  syn: number
  ack: number
  rst: number
}

export type BackendSensorActivity = {
  sensor_id: string
  last_batch_at: string
  flows_last_5m: number
  activity: 'active' | 'idle' | 'stale' | string
}

export type BackendStatsOverview = {
  period: string
  flows_total: number
  bytes_total: number
  packets_total: number
  incidents_total: number
  incidents_by_severity: Record<string, number>
  protocols: BackendProtocolStat[]
  /** Additive Phase 4 field — SUM(tcp_syn/ack/rst). */
  tcp_flags?: BackendTcpFlags
  /** Additive Phase 4 field — derived from network_flows.observed_at. */
  sensors?: BackendSensorActivity[]
}

export type BackendTimeseriesPoint = {
  t: string
  flows: number
  packets: number
  bytes: number
}

export type BackendTimeseries = {
  period: string
  bucket: string
  timezone: string
  from: string
  to: string
  points: BackendTimeseriesPoint[]
}

export type BackendTopologyNode = {
  id: string
  label: string
  ip: string
  mac: string | null
  device_type: string
  is_compromised: boolean
  last_seen: string
}

export type BackendTopologyEdge = {
  id: string
  source: string
  target: string
  protocol: string
  total_bytes: number
  is_under_attack: boolean
  last_seen: string
}

export type BackendTopology = {
  nodes: BackendTopologyNode[]
  edges: BackendTopologyEdge[]
}

export type BackendIncident = {
  incident_id: string
  created_at: string
  flow_id: string | null
  src_ip: string
  src_mac: string | null
  dst_ip: string
  dst_mac: string | null
  attack_class: string
  severity: BackendSeverity
  status: BackendIncidentStatus
  ml_confidence: number
  agent_verdict: string
  recommended_action: string
}

export type BackendIncidentsPage = {
  items: BackendIncident[]
  page: number
  page_size: number
  total: number
}

/** Compact row from GET /api/v1/flows (Recent flows). */
export type BackendFlowListItem = {
  id: string
  sensor_id: string
  observed_at: string
  src_ip: string
  dst_ip: string
  src_port: number
  dst_port: number
  protocol: string
  total_packets: number
  total_bytes: number
}

export type BackendFlowsPage = {
  items: BackendFlowListItem[]
  total: number
  pagination: {
    total: number
    limit: number
    offset: number
  }
}

export type WsEventType = 'FLOW_STATS' | 'INCIDENT_ALERT' | 'TOPOLOGY_UPDATED'

export type WsEnvelope = {
  type: WsEventType
  timestamp: string
  data: unknown
}

export type WsFlowStatsData = {
  batch_id: string
  accepted_flows: number
  bytes_total: number
  packets_total: number
}

export type WsTopologyUpdatedData = {
  batch_id: string
  nodes_upserted: number
  edges_upserted: number
}

export type WsIncidentAlertData = {
  incident_id: string
  severity: string
  attack_class?: string
  status?: string
}
