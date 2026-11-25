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

export type BackendStatsOverview = {
  period: string
  flows_total: number
  bytes_total: number
  packets_total: number
  incidents_total: number
  incidents_by_severity: Record<string, number>
  protocols: BackendProtocolStat[]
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
