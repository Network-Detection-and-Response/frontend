import type { LayoutMode, TopologyEdgeInfo, TopologyNodeInfo } from '@/types/topology'

export type Point = { x: number; y: number }

/** Stable string hash for deterministic jitter (not a crypto hash). */
function hashId(id: string): number {
  let h = 0
  for (let i = 0; i < id.length; i += 1) {
    h = (h * 31 + id.charCodeAt(i)) >>> 0
  }
  return h
}

function degreeMap(
  nodeIds: string[],
  edges: Array<{ source: string; target: string }>,
): Map<string, number> {
  const deg = new Map<string, number>()
  for (const id of nodeIds) deg.set(id, 0)
  for (const edge of edges) {
    deg.set(edge.source, (deg.get(edge.source) ?? 0) + 1)
    deg.set(edge.target, (deg.get(edge.target) ?? 0) + 1)
  }
  return deg
}

/** Hierarchical-ish layout: high-degree nodes on top rows. Client-side only. */
export function layoutHierarchical(
  nodes: Array<{ id: string }>,
  edges: Array<{ source: string; target: string }>,
): Record<string, Point> {
  const ids = nodes.map((n) => n.id)
  const deg = degreeMap(ids, edges)
  const sorted = [...ids].sort((a, b) => {
    const d = (deg.get(b) ?? 0) - (deg.get(a) ?? 0)
    if (d !== 0) return d
    return a.localeCompare(b)
  })

  const result: Record<string, Point> = {}
  const cols = Math.max(3, Math.ceil(Math.sqrt(sorted.length)))
  const xGap = 220
  const yGap = 160
  sorted.forEach((id, index) => {
    const row = Math.floor(index / cols)
    const col = index % cols
    const jitter = (hashId(id) % 37) - 18
    result[id] = { x: 80 + col * xGap + jitter, y: 60 + row * yGap }
  })
  return result
}

export function layoutRadial(
  nodes: Array<{ id: string }>,
  edges: Array<{ source: string; target: string }>,
): Record<string, Point> {
  const ids = nodes.map((n) => n.id)
  if (ids.length === 0) return {}
  const deg = degreeMap(ids, edges)
  const center =
    [...ids].sort((a, b) => {
      const d = (deg.get(b) ?? 0) - (deg.get(a) ?? 0)
      if (d !== 0) return d
      return a.localeCompare(b)
    })[0] ?? ids[0]

  const others = ids.filter((id) => id !== center).sort((a, b) => a.localeCompare(b))
  const result: Record<string, Point> = {
    [center]: { x: 420, y: 300 },
  }
  const radius = 220 + Math.min(others.length, 12) * 8
  others.forEach((id, index) => {
    const angle = (2 * Math.PI * index) / Math.max(others.length, 1) - Math.PI / 2
    result[id] = {
      x: 420 + Math.cos(angle) * radius,
      y: 300 + Math.sin(angle) * radius,
    }
  })
  return result
}

/** Deterministic "force-like" scatter (no simulation loop). */
export function layoutForce(
  nodes: Array<{ id: string }>,
  edges: Array<{ source: string; target: string }>,
): Record<string, Point> {
  const ids = nodes.map((n) => n.id).sort((a, b) => a.localeCompare(b))
  const result: Record<string, Point> = {}
  const cols = Math.max(2, Math.ceil(Math.sqrt(ids.length)))
  ids.forEach((id, index) => {
    const row = Math.floor(index / cols)
    const col = index % cols
    const hx = hashId(id)
    const hy = hashId(`${id}:y`)
    result[id] = {
      x: 60 + col * 200 + (hx % 51) - 25,
      y: 60 + row * 170 + (hy % 41) - 20,
    }
  })
  // Pull connected pairs slightly closer without iteration explosion.
  for (const edge of edges) {
    const a = result[edge.source]
    const b = result[edge.target]
    if (!a || !b) continue
    const mx = (a.x + b.x) / 2
    const my = (a.y + b.y) / 2
    a.x = a.x * 0.85 + mx * 0.15
    a.y = a.y * 0.85 + my * 0.15
    b.x = b.x * 0.85 + mx * 0.15
    b.y = b.y * 0.85 + my * 0.15
  }
  return result
}

export function positionsForMode(
  mode: LayoutMode,
  nodes: Array<{ id: string }>,
  edges: Array<{ source: string; target: string }>,
): Record<string, Point> {
  if (mode === 'radial') return layoutRadial(nodes, edges)
  if (mode === 'force') return layoutForce(nodes, edges)
  return layoutHierarchical(nodes, edges)
}

export function applyLayout(
  nodes: TopologyNodeInfo[],
  edges: TopologyEdgeInfo[],
  mode: LayoutMode,
): TopologyNodeInfo[] {
  const positions = positionsForMode(mode, nodes, edges)
  return nodes.map((node) => ({
    ...node,
    position: positions[node.id] ?? node.position,
  }))
}
