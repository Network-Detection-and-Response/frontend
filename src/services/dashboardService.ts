import { adaptDashboardOverview } from '@/adapters/dashboardAdapter'
import { env } from '@/config/env'
import { dashboardMock } from '@/mocks/dashboard'
import { apiGet, mockDelay } from '@/services/http'
import type {
  BackendIncidentsPage,
  BackendStatsOverview,
  BackendTopology,
} from '@/services/apiTypes'
import type { DataResult } from '@/services/types'
import type { DashboardOverview } from '@/types/dashboard'

function asMockOverview(): DashboardOverview {
  return {
    ...dashboardMock,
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
    },
  }
}

/**
 * Aggregates real Backend endpoints. Does NOT call /api/v1/dashboard (absent).
 */
export async function getDashboardOverview(): Promise<DataResult<DashboardOverview>> {
  if (env.useMocks) {
    await mockDelay()
    return { data: asMockOverview(), source: 'mock' }
  }

  const [stats, topology, incidentsPage] = await Promise.all([
    apiGet<BackendStatsOverview>('/api/v1/stats/overview?period=24h'),
    apiGet<BackendTopology>('/api/v1/topology'),
    apiGet<BackendIncidentsPage>('/api/v1/incidents?page=1&page_size=20'),
  ])

  const data = adaptDashboardOverview({
    stats,
    topology,
    incidents: incidentsPage.items,
    incidentsTotal: incidentsPage.total,
  })

  return { data, source: 'api' }
}
