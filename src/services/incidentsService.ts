import { env } from '@/config/env'
import { incidentsSummary, mockIncidents } from '@/mocks/incidents'
import { apiGet, apiPatch, mockDelay } from '@/services/http'
import type { DataResult } from '@/services/types'
import type { Incident, IncidentStatus, IncidentsSummary } from '@/types/incident'

export type IncidentsPageData = {
  incidents: Incident[]
  summary: IncidentsSummary
}

/** Будущий контракт: GET /api/v1/incidents */
export async function getIncidents(): Promise<DataResult<IncidentsPageData>> {
  if (env.useMocks) {
    await mockDelay()
    return {
      data: {
        incidents: mockIncidents.map((item) => ({ ...item })),
        summary: incidentsSummary,
      },
      source: 'mock',
    }
  }

  const data = await apiGet<IncidentsPageData>('/api/v1/incidents')
  return { data, source: 'api' }
}

/** Будущий контракт: PATCH /api/v1/incidents/:id */
export async function updateIncidentStatus(
  id: string,
  status: IncidentStatus,
): Promise<DataResult<Incident>> {
  if (env.useMocks) {
    await mockDelay(80)
    const found = mockIncidents.find((item) => item.id === id)
    if (!found) {
      throw new Error(`Incident ${id} not found in mocks`)
    }
    return { data: { ...found, status }, source: 'mock' }
  }

  const data = await apiPatch<Incident>(`/api/v1/incidents/${encodeURIComponent(id)}`, {
    status,
  })
  return { data, source: 'api' }
}
