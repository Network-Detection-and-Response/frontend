import { afterEach, describe, expect, it, vi } from 'vitest'
import { AUTH_EXPIRED_EVENT } from '@/auth/sessionEvents'
import { apiDelete, apiGet, apiPatch, apiPost } from '@/services/http'

describe('http client credentials and auth expiry', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('apiGet sends credentials include', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      expect(init?.credentials).toBe('include')
      return new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    await expect(apiGet<{ ok: boolean }>('/api/v1/topology')).resolves.toEqual({ ok: true })
  })

  it('apiPatch sends credentials include', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      expect(init?.credentials).toBe('include')
      expect(init?.method).toBe('PATCH')
      return new Response(JSON.stringify({ data: { status: 'ACKNOWLEDGED' } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    await expect(
      apiPatch<{ status: string }>('/api/v1/incidents/x', { status: 'ACKNOWLEDGED' }),
    ).resolves.toEqual({ status: 'ACKNOWLEDGED' })
  })

  it('apiPost and apiDelete send credentials include', async () => {
    const fetchMock = vi.fn(async (_url: string, init?: RequestInit) => {
      expect(init?.credentials).toBe('include')
      return new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    await expect(apiPost<{ ok: boolean }>('/api/v1/telegram/link-token')).resolves.toEqual({
      ok: true,
    })
    await expect(apiDelete<{ ok: boolean }>('/api/v1/telegram/link')).resolves.toEqual({
      ok: true,
    })
    expect(fetchMock.mock.calls[0]?.[1]?.method).toBe('POST')
    expect(fetchMock.mock.calls[1]?.[1]?.method).toBe('DELETE')
  })

  it('apiGet 401 dispatches auth-expired event', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Требуется авторизация' } }),
        {
          status: 401,
          headers: { 'Content-Type': 'application/json' },
        },
      ),
    )
    const dispatchSpy = vi.fn(() => true)
    vi.stubGlobal('fetch', fetchMock)
    vi.stubGlobal('window', {
      dispatchEvent: dispatchSpy,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })

    await expect(apiGet('/api/v1/incidents')).rejects.toMatchObject({ status: 401 })
    expect(dispatchSpy).toHaveBeenCalled()
    const event = dispatchSpy.mock.calls[0]?.[0] as { type?: string } | undefined
    expect(event?.type).toBe(AUTH_EXPIRED_EVENT)
  })
})
