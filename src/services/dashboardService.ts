import { env } from '@/config/env'
import { dashboardMock } from '@/mocks/dashboard'
import { apiGet, mockDelay } from '@/services/http'
import type { DataResult } from '@/services/types'
import type { DashboardMock } from '@/types/dashboard'

/** Будущий контракт: GET /api/v1/dashboard */
export async function getDashboardOverview(): Promise<DataResult<DashboardMock>> {
  if (env.useMocks) {
    await mockDelay()
    return { data: dashboardMock, source: 'mock' }
  }

  const data = await apiGet<DashboardMock>('/api/v1/dashboard')
  return { data, source: 'api' }
}
