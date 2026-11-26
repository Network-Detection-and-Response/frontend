import { adaptDashboardOverview } from '@/adapters/dashboardAdapter'
import { env } from '@/config/env'
import { dashboardMock } from '@/mocks/dashboard'
import { apiGet, mockDelay } from '@/services/http'
import type {
  BackendFlowsPage,
  BackendIncidentsPage,
  BackendStatsOverview,
  BackendTimeseries,
  BackendTopology,
} from '@/services/apiTypes'
import type { DataResult } from '@/services/types'
import type { DashboardOverview } from '@/types/dashboard'

function asMockOverview(): DashboardOverview {
  return {
    ...dashboardMock,
    recentFlows: dashboardMock.recentFlows ?? [],
    recentFlowsTotal: dashboardMock.recentFlowsTotal ?? 0,
    traffic: dashboardMock.traffic,
    anomaly: dashboardMock.anomaly,
    tcpFlags: dashboardMock.tcpFlags,
    agent: dashboardMock.agent,
    sensors: dashboardMock.sensors,
    topologyAlert: dashboardMock.topologyAlert,
    unavailable: {
      trafficSeries: false,
      tcpFlags: false,
      sensorFleet: false,
      agentVerdict: false,
      recentFlows: true,
    },
  }
}

/**
 * Aggregates real Backend endpoints. Does NOT call /api/v1/dashboard (absent).
 * Recent flows: GET /api/v1/flows?limit=50&offset=0.
 */
export async function getDashboardOverview(): Promise<DataResult<DashboardOverview>> {
  if (env.useMocks) {
    await mockDelay()
    return { data: asMockOverview(), source: 'mock' }
  }

  const [stats, timeseries, topology, incidentsPage, flowsSettled] = await Promise.all([
    apiGet<BackendStatsOverview>('/api/v1/stats/overview?period=24h'),
    apiGet<BackendTimeseries>('/api/v1/stats/timeseries?period=1h'),
    apiGet<BackendTopology>('/api/v1/topology'),
    apiGet<BackendIncidentsPage>('/api/v1/incidents?page=1&page_size=20'),
    apiGet<BackendFlowsPage>('/api/v1/flows?limit=50&offset=0').then(
      (page) => ({ ok: true as const, page }),
      () => ({ ok: false as const, page: null }),
    ),
  ])

  const data = adaptDashboardOverview({
    stats,
    timeseries,
    topology,
    incidents: incidentsPage.items,
    incidentsTotal: incidentsPage.total,
    recentFlows: flowsSettled.ok ? flowsSettled.page.items : null,
    recentFlowsTotal: flowsSettled.ok ? flowsSettled.page.total : 0,
    recentFlowsAvailable: flowsSettled.ok,
  })

  return { data, source: 'api' }
}
