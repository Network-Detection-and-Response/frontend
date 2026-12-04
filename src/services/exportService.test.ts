import { afterEach, describe, expect, it, vi } from 'vitest'
import { downloadIncidentsCsv } from '@/services/exportService'

vi.mock('@/config/env', () => ({
  env: {
    apiBaseUrl: 'http://127.0.0.1:18080',
    useMocks: false,
  },
}))

vi.mock('@/lib/csvDownload', () => ({
  defaultExportFilename: () => 'incidents.csv',
  filenameFromContentDisposition: () => 'incidents.csv',
  triggerBlobDownload: vi.fn(),
}))

describe('exportService credentials', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('downloadIncidentsCsv sends credentials include', async () => {
    const csv = 'incident_id\n1\n'
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      expect(init?.credentials).toBe('include')
      return new Response(csv, {
        status: 200,
        headers: {
          'Content-Type': 'text/csv; charset=utf-8',
          'X-Export-Returned': '1',
          'X-Export-Truncated': 'false',
        },
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    const result = await downloadIncidentsCsv()
    expect(result.returned).toBe(1)
    expect(fetchMock).toHaveBeenCalled()
  })
})
