import { describe, expect, it } from 'vitest'
import {
  applyDraggedPositions,
  mergeTopologyPositions,
} from '@/lib/topologyPositions'
import type { TopologyEdgeInfo, TopologyNodeInfo } from '@/types/topology'

function node(id: string, position = { x: 0, y: 0 }): TopologyNodeInfo {
  return {
    id,
    label: id,
    ip: '10.0.0.1',
    mac: null,
    deviceType: 'unknown',
    icon: 'lan',
    subtitle: id,
    isCompromised: false,
    position,
  }
}

function edge(id: string, source: string, target: string): TopologyEdgeInfo {
  return { id, source, target, protocol: 'TCP', kind: 'normal' }
}

describe('mergeTopologyPositions', () => {
  it('keeps user-dragged position after a data refresh (Test 1)', () => {
    const nodes = [node('A'), node('B')]
    const edges = [edge('e1', 'A', 'B')]
    const first = mergeTopologyPositions({
      nodes,
      edges,
      mode: 'hierarchical',
      preserved: {},
      forceRelayout: true,
    })

    const dragged = applyDraggedPositions(first.positions, [
      { id: 'A', position: { x: 777, y: 333 } },
    ])

    const refreshed = mergeTopologyPositions({
      nodes: [node('A'), node('B')],
      edges,
      mode: 'hierarchical',
      preserved: dragged,
    })

    expect(refreshed.positions.A).toEqual({ x: 777, y: 333 })
    expect(refreshed.nodes.find((n) => n.id === 'A')?.position).toEqual({
      x: 777,
      y: 333,
    })
  })

  it('preserves multiple dragged nodes across TOPOLOGY_UPDATED-like refresh (Test 2)', () => {
    const nodes = [node('A'), node('B'), node('C')]
    const edges = [edge('e1', 'A', 'B'), edge('e2', 'B', 'C')]
    const base = mergeTopologyPositions({
      nodes,
      edges,
      mode: 'radial',
      preserved: {},
      forceRelayout: true,
    })
    const dragged = applyDraggedPositions(base.positions, [
      { id: 'A', position: { x: 11, y: 22 } },
      { id: 'C', position: { x: 55, y: 66 } },
    ])

    const afterWs = mergeTopologyPositions({
      nodes,
      edges,
      mode: 'radial',
      preserved: dragged,
    })

    expect(afterWs.positions.A).toEqual({ x: 11, y: 22 })
    expect(afterWs.positions.C).toEqual({ x: 55, y: 66 })
    expect(afterWs.positions.B).toEqual(dragged.B)
  })

  it('adds a new node without moving existing ones (Test 3)', () => {
    const initialNodes = [node('A'), node('B')]
    const edges = [edge('e1', 'A', 'B')]
    const base = mergeTopologyPositions({
      nodes: initialNodes,
      edges,
      mode: 'hierarchical',
      preserved: {},
      forceRelayout: true,
    })
    const dragged = applyDraggedPositions(base.positions, [
      { id: 'A', position: { x: 100, y: 200 } },
      { id: 'B', position: { x: 300, y: 400 } },
    ])

    const withNew = mergeTopologyPositions({
      nodes: [...initialNodes, node('D')],
      edges: [...edges, edge('e2', 'A', 'D')],
      mode: 'hierarchical',
      preserved: dragged,
    })

    expect(withNew.positions.A).toEqual({ x: 100, y: 200 })
    expect(withNew.positions.B).toEqual({ x: 300, y: 400 })
    expect(withNew.nodes.some((n) => n.id === 'D')).toBe(true)
    expect(withNew.positions.D).toBeDefined()
    // New node must not reuse the exact dragged coords of A/B.
    expect(withNew.positions.D).not.toEqual(withNew.positions.A)
    expect(withNew.positions.D).not.toEqual(withNew.positions.B)
  })

  it('updates edges while keeping coordinates (Test 4)', () => {
    const nodes = [node('A'), node('B'), node('C')]
    const base = mergeTopologyPositions({
      nodes,
      edges: [edge('e1', 'A', 'B')],
      mode: 'force',
      preserved: {},
      forceRelayout: true,
    })
    const dragged = applyDraggedPositions(base.positions, [
      { id: 'B', position: { x: 42, y: 84 } },
    ])

    const afterEdges = mergeTopologyPositions({
      nodes,
      edges: [edge('e2', 'A', 'C'), edge('e3', 'C', 'B')],
      mode: 'force',
      preserved: dragged,
    })

    expect(afterEdges.positions.B).toEqual({ x: 42, y: 84 })
    expect(afterEdges.positions.A).toEqual(dragged.A)
    expect(afterEdges.positions.C).toEqual(dragged.C)
  })

  it('forceRelayout restores algorithm layout (Test 5 — Reset)', () => {
    const nodes = [node('A'), node('B')]
    const edges = [edge('e1', 'A', 'B')]
    const base = mergeTopologyPositions({
      nodes,
      edges,
      mode: 'hierarchical',
      preserved: {},
      forceRelayout: true,
    })
    const dragged = applyDraggedPositions(base.positions, [
      { id: 'A', position: { x: 999, y: 888 } },
    ])

    const reset = mergeTopologyPositions({
      nodes,
      edges,
      mode: 'hierarchical',
      preserved: dragged,
      forceRelayout: true,
    })

    expect(reset.positions.A).not.toEqual({ x: 999, y: 888 })
    expect(reset.positions.A).toEqual(base.positions.A)
  })

  it('survives several sequential refreshes (Test 6)', () => {
    const nodes = [node('A'), node('B')]
    const edges = [edge('e1', 'A', 'B')]
    let positions = mergeTopologyPositions({
      nodes,
      edges,
      mode: 'hierarchical',
      preserved: {},
      forceRelayout: true,
    }).positions

    positions = applyDraggedPositions(positions, [
      { id: 'A', position: { x: 15, y: 25 } },
      { id: 'B', position: { x: 35, y: 45 } },
    ])

    for (let i = 0; i < 5; i += 1) {
      positions = mergeTopologyPositions({
        nodes,
        edges,
        mode: 'hierarchical',
        preserved: positions,
      }).positions
    }

    expect(positions.A).toEqual({ x: 15, y: 25 })
    expect(positions.B).toEqual({ x: 35, y: 45 })
  })

  it('drops positions for nodes removed from Backend', () => {
    const positions = mergeTopologyPositions({
      nodes: [node('A'), node('B')],
      edges: [],
      mode: 'hierarchical',
      preserved: {
        A: { x: 1, y: 2 },
        B: { x: 3, y: 4 },
        Gone: { x: 9, y: 9 },
      },
    }).positions

    expect(positions.A).toEqual({ x: 1, y: 2 })
    expect(positions.B).toEqual({ x: 3, y: 4 })
    expect(positions.Gone).toBeUndefined()
  })
})
