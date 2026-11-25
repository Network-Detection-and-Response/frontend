import { formatBytes } from '@/lib/format'
import { positionsForMode } from '@/lib/topologyLayout'
import type {
  BackendTopology,
  BackendTopologyEdge,
  BackendTopologyNode,
} from '@/services/apiTypes'
import type {
  TopologyEdgeInfo,
  TopologyEdgeKind,
  TopologyNodeInfo,
  TopologySummary,
} from '@/types/topology'
import type { TopologyPreviewEdge, TopologyPreviewNode } from '@/types/dashboard'

const deviceIcon: Record<string, string> = {
  gateway: 'router',
  firewall: 'local_fire_department',
  switch: 'hub',
  server: 'dns',
  endpoint: 'computer',
  unknown: 'lan',
}

function iconForDevice(deviceType: string): string {
  return deviceIcon[deviceType.toLowerCase()] ?? 'lan'
}

function edgeKind(edge: BackendTopologyEdge): TopologyEdgeKind {
  if (edge.is_under_attack) return 'attack'
  if (edge.total_bytes >= 1_000_000) return 'highspeed'
  if (edge.protocol.toUpperCase() === 'TCP' && edge.total_bytes >= 100_000) return 'backbone'
  return 'normal'
}

export function adaptTopologyNode(
  dto: BackendTopologyNode,
  position: { x: number; y: number },
): TopologyNodeInfo {
  const deviceType = dto.device_type || 'unknown'
  return {
    id: dto.id,
    label: dto.label || dto.ip || dto.id,
    ip: dto.ip,
    mac: dto.mac,
    deviceType,
    icon: iconForDevice(deviceType),
    subtitle: dto.mac ? `${dto.ip} · ${dto.mac}` : dto.ip,
    isCompromised: dto.is_compromised,
    position,
    // UI-only layout; not a measured network property.
  }
}

export function adaptTopologyEdge(dto: BackendTopologyEdge): TopologyEdgeInfo {
  const kind = edgeKind(dto)
  return {
    id: dto.id,
    source: dto.source,
    target: dto.target,
    protocol: dto.protocol,
    kind,
    label:
      kind === 'attack'
        ? `${dto.protocol} · attack`
        : `${dto.protocol} · ${formatBytes(dto.total_bytes)}`,
  }
}

export function adaptTopologyGraph(
  dto: BackendTopology,
): { nodes: TopologyNodeInfo[]; edges: TopologyEdgeInfo[]; summary: TopologySummary } {
  const positions = positionsForMode('hierarchical', dto.nodes, dto.edges)
  const nodes = dto.nodes.map((node) =>
    adaptTopologyNode(node, positions[node.id] ?? { x: 0, y: 0 }),
  )
  const edges = dto.edges.map(adaptTopologyEdge)
  return { nodes, edges, summary: summarizeTopology(nodes, edges) }
}

export function summarizeTopology(
  nodes: TopologyNodeInfo[],
  edges: TopologyEdgeInfo[],
): TopologySummary {
  const compromised = nodes.filter((n) => n.isCompromised)
  const byType = (type: string) =>
    nodes.filter((n) => n.deviceType.toLowerCase() === type).length

  return {
    activeNodes: nodes.length,
    endpoints: byType('endpoint') || nodes.filter((n) => n.deviceType === 'unknown').length,
    servers: byType('server'),
    activeEdges: edges.length,
    // Latency / sensor fleet are not provided by Backend — keep honest placeholders.
    latency: 'н/д',
    compromisedCount: compromised.length,
    compromisedLabels:
      compromised.length === 0
        ? 'Нет отмеченных узлов'
        : compromised
            .slice(0, 3)
            .map((n) => n.label)
            .join(', '),
    sensorsOnline: 'н/д',
  }
}

/** Compact preview for Dashboard (client layout in SVG viewBox). */
export function adaptTopologyPreview(dto: BackendTopology): {
  nodes: TopologyPreviewNode[]
  edges: TopologyPreviewEdge[]
  alert: { path: string; note: string } | null
} {
  const limitedNodes = [...dto.nodes]
    .sort((a, b) => {
      if (a.is_compromised !== b.is_compromised) return a.is_compromised ? -1 : 1
      return a.id.localeCompare(b.id)
    })
    .slice(0, 12)
  const idSet = new Set(limitedNodes.map((n) => n.id))
  const limitedEdges = dto.edges.filter((e) => idSet.has(e.source) && idSet.has(e.target))
  const positions = positionsForMode('hierarchical', limitedNodes, limitedEdges)

  // Fit into 320×220 preview viewBox.
  const points = Object.values(positions)
  const minX = Math.min(...points.map((p) => p.x), 0)
  const maxX = Math.max(...points.map((p) => p.x), 1)
  const minY = Math.min(...points.map((p) => p.y), 0)
  const maxY = Math.max(...points.map((p) => p.y), 1)
  const scaleX = 260 / Math.max(maxX - minX, 1)
  const scaleY = 160 / Math.max(maxY - minY, 1)
  const scale = Math.min(scaleX, scaleY)

  const nodes: TopologyPreviewNode[] = limitedNodes.map((node) => {
    const p = positions[node.id] ?? { x: 0, y: 0 }
    const short = (node.label || node.ip || '?').slice(0, 4).toUpperCase()
    return {
      id: node.id,
      label: node.label || node.ip,
      short,
      x: 30 + (p.x - minX) * scale,
      y: 30 + (p.y - minY) * scale,
      radius: node.is_compromised ? 12 : 10,
      compromised: node.is_compromised,
      tone: node.is_compromised ? 'critical' : 'violet',
    }
  })

  const edges: TopologyPreviewEdge[] = limitedEdges.map((edge) => ({
    from: edge.source,
    to: edge.target,
    attack: edge.is_under_attack,
  }))

  const attack = limitedEdges.find((e) => e.is_under_attack)
  const alert = attack
    ? {
        path: `${attack.source} → ${attack.target}`,
        note: `Атака по протоколу ${attack.protocol} (флаг Backend)`,
      }
    : nodes.length === 0
      ? null
      : {
          path: `${nodes.length} узлов · ${edges.length} рёбер`,
          note: 'Наблюдаемый граф связей (не физическая схема)',
        }

  return { nodes, edges, alert }
}
