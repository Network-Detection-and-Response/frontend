export type Severity = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'

export type IncidentStatus =
  | 'OPEN'
  | 'ACKNOWLEDGED'
  | 'RESOLVED'
  | 'FALSE_POSITIVE'

export type AttackClass =
  | 'Normal'
  | 'PortScan'
  | 'DDoS'
  | 'BruteForce'
  | 'Unknown'

export type IncidentPort = {
  label: string
  anomalous?: boolean
}

export type Incident = {
  id: string
  title: string
  detail: string
  severity: Severity
  status: IncidentStatus
  attackClass: AttackClass
  srcIp: string
  srcMac: string | null
  srcLabel?: string
  dstIp: string
  dstLabel?: string
  dstPort?: string
  mlConfidence: number
  agentVerdict: string
  recommendedAction: string
  relativeTime: string
  actionLabel: string
  actionTone: 'critical' | 'secondary'
  tag?: string
  hostName?: string
  os?: string
  whyNotFalsePositive?: string
  openPorts?: IncidentPort[]
  inboundThroughput?: string
  outboundThroughput?: string
  outboundSpike?: string
  topologyPath?: string
  protocol?: string
}

export type IncidentsSummary = {
  total: number
  critical: number
  high: number
  medium: number
  low: number
  falsePositive: number
  open: number
  acknowledged: number
}
