import { positionsForMode, type Point } from '@/lib/topologyLayout'
import type { LayoutMode, TopologyEdgeInfo, TopologyNodeInfo } from '@/types/topology'

export type PositionMap = Record<string, Point>

/**
 * Merge incoming graph nodes with preserved user/layout positions.
 *
 * - Existing IDs keep coordinates from `preserved`.
 * - New IDs get a fresh algorithm position (or a slot near the graph).
 * - Removed IDs are dropped from the result.
 * - When `forceRelayout` is true, all nodes get algorithm positions.
 */
export function mergeTopologyPositions(input: {
  nodes: TopologyNodeInfo[]
  edges: TopologyEdgeInfo[]
  mode: LayoutMode
  preserved: PositionMap
  forceRelayout?: boolean
}): { nodes: TopologyNodeInfo[]; positions: PositionMap } {
  const { nodes, edges, mode, preserved, forceRelayout = false } = input

  if (nodes.length === 0) {
    return { nodes: [], positions: {} }
  }

  const algorithm = positionsForMode(mode, nodes, edges)
  const next: PositionMap = {}

  for (const node of nodes) {
    if (!forceRelayout && preserved[node.id]) {
      next[node.id] = { ...preserved[node.id]! }
    } else {
      next[node.id] = { ...(algorithm[node.id] ?? node.position) }
    }
  }

  // Place brand-new nodes that somehow lack algorithm coords away from the cluster.
  const existingIds = Object.keys(preserved)
  if (!forceRelayout && existingIds.length > 0) {
    let newIndex = 0
    for (const node of nodes) {
      if (preserved[node.id]) continue
      if (algorithm[node.id]) continue
      const anchor = preserved[existingIds[existingIds.length - 1]!] ?? { x: 80, y: 60 }
      next[node.id] = {
        x: anchor.x + 160 + (newIndex % 3) * 40,
        y: anchor.y + 80 + Math.floor(newIndex / 3) * 40,
      }
      newIndex += 1
    }
  }

  const laidOut = nodes.map((node) => ({
    ...node,
    position: next[node.id] ?? node.position,
  }))

  return { nodes: laidOut, positions: next }
}

/** Apply drag updates into a position map keyed by Backend node id. */
export function applyDraggedPositions(
  current: PositionMap,
  updates: Array<{ id: string; position: Point }>,
): PositionMap {
  if (updates.length === 0) return current
  const next = { ...current }
  for (const item of updates) {
    next[item.id] = { x: item.position.x, y: item.position.y }
  }
  return next
}
