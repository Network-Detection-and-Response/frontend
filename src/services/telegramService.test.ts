import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createTelegramLinkToken,
  fetchTelegramLink,
  unlinkTelegram,
} from '@/services/telegramService'

describe('telegramService', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.restoreAllMocks()
  })

  it('fetchTelegramLink calls GET /api/v1/telegram/link with credentials', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(String(url)).toContain('/api/v1/telegram/link')
      expect(init?.method ?? 'GET').toBe('GET')
      expect(init?.credentials).toBe('include')
      return new Response(JSON.stringify({ data: { linked: false } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    await expect(fetchTelegramLink()).resolves.toEqual({ linked: false })
  })

  it('createTelegramLinkToken calls POST /api/v1/telegram/link-token', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(String(url)).toContain('/api/v1/telegram/link-token')
      expect(init?.method).toBe('POST')
      expect(init?.credentials).toBe('include')
      return new Response(
        JSON.stringify({
          data: {
            token: 'abc',
            expires_at: '2026-12-04T19:30:00Z',
            deep_link: 'https://t.me/ndr_bot?start=abc',
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    })
    vi.stubGlobal('fetch', fetchMock)
    const result = await createTelegramLinkToken()
    expect(result.deep_link).toBe('https://t.me/ndr_bot?start=abc')
    expect(result.token).toBe('abc')
  })

  it('unlinkTelegram calls DELETE /api/v1/telegram/link', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(String(url)).toContain('/api/v1/telegram/link')
      expect(init?.method).toBe('DELETE')
      expect(init?.credentials).toBe('include')
      return new Response(JSON.stringify({ data: { ok: true } }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    await expect(unlinkTelegram()).resolves.toEqual({ ok: true })
  })

  it('surfaces API errors without treating token issuance as linked', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(
        JSON.stringify({
          error: { code: 'CONFIGURATION_ERROR', message: 'Telegram-бот не настроен' },
        }),
        { status: 503, headers: { 'Content-Type': 'application/json' } },
      ),
    )
    vi.stubGlobal('fetch', fetchMock)
    await expect(createTelegramLinkToken()).rejects.toMatchObject({
      status: 503,
      code: 'CONFIGURATION_ERROR',
    })
  })
})
