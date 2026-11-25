import { describe, expect, it } from 'vitest'
import { adaptTopologyGraph, adaptTopologyPreview } from '@/adapters/topologyAdapter'
import type { BackendTopology } from '@/services/apiTypes'

const sample: BackendTopology = {
  nodes: [
    {
      id: 'mac:00:E9:3A:DE:0F:D1',
      label: '192.168.31.224',
      ip: '192.168.31.224',
      mac: '00:e9:3a:de:0f:d1',
      device_type: 'unknown',
      is_compromised: false,
      last_seen: '2026-11-24T15:53:37Z',
    },
    {
      id: 'mac:3C:CD:57:70:B7:AA',
      label: '208.77.165.212',
      ip: '208.77.165.212',
      mac: '3c:cd:57:70:b7:aa',
      device_type: 'unknown',
      is_compromised: true,
      last_seen: '2026-11-24T15:50:01Z',
    },
  ],
  edges: [
    {
      id: 'edge-1',
      source: 'mac:00:E9:3A:DE:0F:D1',
      target: 'mac:3C:CD:57:70:B7:AA',
      protocol: 'TCP',
      total_bytes: 2_039_728,
      is_under_attack: true,
      last_seen: '2026-11-24T15:50:01Z',
    },
  ],
}

describe('topologyAdapter', () => {
  it('assigns client-side positions without Backend layout fields', () => {
    const graph = adaptTopologyGraph(sample)
    expect(graph.nodes).toHaveLength(2)
    expect(graph.edges).toHaveLength(1)
    expect(graph.edges[0]?.kind).toBe('attack')
    for (const node of graph.nodes) {
      expect(node.position.x).toEqual(expect.any(Number))
      expect(node.position.y).toEqual(expect.any(Number))
      expect(node.icon).toBeTruthy()
    }
    expect(graph.summary.activeNodes).toBe(2)
    expect(graph.summary.compromisedCount).toBe(1)
    expect(graph.summary.sensorsOnline).toBe('н/д')
  })

  it('builds dashboard preview from real nodes/edges', () => {
    const preview = adaptTopologyPreview(sample)
    expect(preview.nodes.length).toBeGreaterThan(0)
    expect(preview.edges[0]?.attack).toBe(true)
    expect(preview.alert).not.toBeNull()
  })
})
