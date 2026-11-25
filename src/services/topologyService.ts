import { adaptIncident } from '@/adapters/incidentsAdapter'
import { adaptTopologyGraph } from '@/adapters/topologyAdapter'
import { env } from '@/config/env'
import { mockIncidents } from '@/mocks/incidents'
import {
  topologyEdges,
  topologyNodes,
  topologySummary,
} from '@/mocks/topology'
import { apiGet, mockDelay } from '@/services/http'
import type {
  BackendIncidentsPage,
  BackendTopology,
} from '@/services/apiTypes'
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

function attachRelatedIncidents(
  nodes: TopologyNodeInfo[],
  incidents: Incident[],
): TopologyNodeInfo[] {
  return nodes.map((node) => {
    const related = incidents
      .filter(
        (inc) =>
          inc.srcIp === node.ip ||
          inc.dstIp === node.ip ||
          (node.mac != null &&
            inc.srcMac != null &&
            inc.srcMac.toLowerCase() === node.mac.toLowerCase()),
      )
      .map((inc) => inc.id)
    return {
      ...node,
      relatedIncidentIds: related,
      isTarget: related.length > 0 ? true : node.isTarget,
    }
  })
}

/** GET /api/v1/topology (+ optional incidents for inspector links). */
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

  const [topology, incidentsPage] = await Promise.all([
    apiGet<BackendTopology>('/api/v1/topology'),
    apiGet<BackendIncidentsPage>('/api/v1/incidents?page=1&page_size=100').catch(
      () =>
        ({
          items: [],
          page: 1,
          page_size: 100,
          total: 0,
        }) satisfies BackendIncidentsPage,
    ),
  ])

  const graph = adaptTopologyGraph(topology)
  const incidents = incidentsPage.items.map((item) => adaptIncident(item))
  const nodes = attachRelatedIncidents(graph.nodes, incidents)

  return {
    data: {
      summary: graph.summary,
      nodes,
      edges: graph.edges,
      incidents,
    },
    source: 'api',
  }
}
