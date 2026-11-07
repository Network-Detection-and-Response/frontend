import { env } from '@/config/env'
import { mockIncidents } from '@/mocks/incidents'
import {
  topologyEdges,
  topologyNodes,
  topologySummary,
} from '@/mocks/topology'
import { apiGet, mockDelay } from '@/services/http'
import type { DataResult } from '@/services/types'
import type { Incident } from '@/types/incident'
import type {
  TopologyEdgeInfo,
  TopologyNodeInfo,
  TopologySummary,
} from '@/types/topology'

export type TopologyPageData = {
  summary: TopologySummary
  nodes: TopologyNodeInfo[]
  edges: TopologyEdgeInfo[]
  incidents: Incident[]
}

/** Будущий контракт: GET /api/v1/topology */
export async function getTopology(): Promise<DataResult<TopologyPageData>> {
  if (env.useMocks) {
    await mockDelay()
    return {
      data: {
        summary: topologySummary,
        nodes: topologyNodes.map((node) => ({ ...node })),
        edges: topologyEdges.map((edge) => ({ ...edge })),
        incidents: mockIncidents.map((item) => ({ ...item })),
      },
      source: 'mock',
    }
  }

  const data = await apiGet<TopologyPageData>('/api/v1/topology')
  return { data, source: 'api' }
}
