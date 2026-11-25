import { adaptIncident, adaptIncidentsPage } from '@/adapters/incidentsAdapter'
import { env } from '@/config/env'
import { incidentsSummary, mockIncidents } from '@/mocks/incidents'
import { apiGet, apiPatch, mockDelay } from '@/services/http'
import type { BackendIncident, BackendIncidentsPage } from '@/services/apiTypes'
import type { DataResult } from '@/services/types'
import type { Incident, IncidentStatus, IncidentsSummary } from '@/types/incident'

export type IncidentsPageData = {
  incidents: Incident[]
  summary: IncidentsSummary
  page: number
  pageSize: number
  total: number
}

export type IncidentsQuery = {
  page?: number
  pageSize?: number
  severity?: string
  status?: string
}

function buildQuery(params: IncidentsQuery): string {
  const q = new URLSearchParams()
  q.set('page', String(params.page ?? 1))
  q.set('page_size', String(params.pageSize ?? 100))
  if (params.severity && params.severity !== 'ALL') q.set('severity', params.severity)
  if (params.status && params.status !== 'ALL') q.set('status', params.status)
  return q.toString()
}

/** GET /api/v1/incidents — adapts snake_case DTO + pagination. */
export async function getIncidents(
  query: IncidentsQuery = {},
): Promise<DataResult<IncidentsPageData>> {
  if (env.useMocks) {
    await mockDelay()
    return {
      data: {
        incidents: mockIncidents.map((item) => ({ ...item })),
        summary: incidentsSummary,
        page: 1,
        pageSize: mockIncidents.length,
        total: mockIncidents.length,
      },
      source: 'mock',
    }
  }

  const page = await apiGet<BackendIncidentsPage>(
    `/api/v1/incidents?${buildQuery(query)}`,
  )
  const adapted = adaptIncidentsPage(page)
  return { data: adapted, source: 'api' }
}

/** PATCH /api/v1/incidents/:id — body `{ status }`. */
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

  // Backend forbids setting OPEN via PATCH.
  if (status === 'OPEN') {
    throw new Error('Backend не принимает статус OPEN через PATCH')
  }

  const dto = await apiPatch<BackendIncident>(
    `/api/v1/incidents/${encodeURIComponent(id)}`,
    { status },
  )
  return { data: adaptIncident(dto), source: 'api' }
}
