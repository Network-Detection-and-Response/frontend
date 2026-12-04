import { notifyAuthExpired } from '@/auth/sessionEvents'
import { env } from '@/config/env'
import {
  defaultExportFilename,
  filenameFromContentDisposition,
  triggerBlobDownload,
} from '@/lib/csvDownload'
import { ApiClientError, type ApiErrorBody } from '@/services/types'

export type IncidentsExportQuery = {
  severity?: string
  status?: string
  since?: string
  until?: string
}

function buildExportQuery(params: IncidentsExportQuery): string {
  const q = new URLSearchParams()
  if (params.severity && params.severity !== 'ALL') q.set('severity', params.severity)
  if (params.status && params.status !== 'ALL') q.set('status', params.status)
  if (params.since) q.set('since', params.since)
  if (params.until) q.set('until', params.until)
  return q.toString()
}

async function parseExportError(response: Response): Promise<ApiClientError> {
  try {
    const body = (await response.json()) as ApiErrorBody
    return new ApiClientError(
      response.status,
      body.error?.code ?? 'HTTP_ERROR',
      body.error?.message ?? response.statusText,
    )
  } catch {
    return new ApiClientError(response.status, 'HTTP_ERROR', response.statusText)
  }
}

/**
 * Downloads incidents CSV from Backend GET /api/v1/incidents/export.
 * Refuses mock mode — export must reflect PostgreSQL data.
 */
export async function downloadIncidentsCsv(
  query: IncidentsExportQuery = {},
): Promise<{ filename: string; truncated: boolean; returned: number }> {
  if (env.useMocks) {
    throw new Error(
      'Экспорт CSV недоступен в режиме моков — нужны реальные данные Backend/PostgreSQL.',
    )
  }

  const qs = buildExportQuery(query)
  const path = qs ? `/api/v1/incidents/export?${qs}` : '/api/v1/incidents/export'
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    credentials: 'include',
    headers: { Accept: 'text/csv, application/json' },
  })

  if (!response.ok) {
    if (response.status === 401) {
      notifyAuthExpired()
    }
    throw await parseExportError(response)
  }

  const contentType = response.headers.get('Content-Type') ?? ''
  if (!contentType.includes('text/csv') && !contentType.includes('application/octet-stream')) {
    throw new Error('Backend вернул неожиданный тип ответа вместо CSV')
  }

  const blob = await response.blob()
  if (blob.size === 0) {
    throw new Error('Backend вернул пустой файл экспорта')
  }

  const filename = filenameFromContentDisposition(
    response.headers.get('Content-Disposition'),
    defaultExportFilename('incidents'),
  )
  triggerBlobDownload(blob, filename)

  const returned = Number(response.headers.get('X-Export-Returned') ?? '0')
  const truncated = response.headers.get('X-Export-Truncated') === 'true'
  return { filename, truncated, returned }
}
