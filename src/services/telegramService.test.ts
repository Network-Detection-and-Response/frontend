import { afterEach, describe, expect, it, vi } from 'vitest'
import {
  createTelegramLinkToken,
  fetchNotificationSettings,
  fetchTelegramLink,
  unlinkTelegram,
  updateNotificationSettings,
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

  it('fetchNotificationSettings calls GET /api/v1/telegram/notification-settings', async () => {
    const payload = {
      telegram_linked: false,
      telegram_enabled: true,
      min_severity: 'HIGH',
      effective: { can_receive: false, reason: 'not_linked' },
    }
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(String(url)).toContain('/api/v1/telegram/notification-settings')
      expect(init?.method ?? 'GET').toBe('GET')
      expect(init?.credentials).toBe('include')
      return new Response(JSON.stringify({ data: payload }), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    })
    vi.stubGlobal('fetch', fetchMock)
    await expect(fetchNotificationSettings()).resolves.toEqual(payload)
  })

  it('updateNotificationSettings calls PUT with CSRF-friendly credentials', async () => {
    const fetchMock = vi.fn(async (url: string, init?: RequestInit) => {
      expect(String(url)).toContain('/api/v1/telegram/notification-settings')
      expect(init?.method).toBe('PUT')
      expect(init?.credentials).toBe('include')
      expect(JSON.parse(String(init?.body))).toEqual({
        telegram_enabled: false,
        min_severity: 'CRITICAL',
      })
      return new Response(
        JSON.stringify({
          data: {
            telegram_linked: true,
            telegram_enabled: false,
            min_severity: 'CRITICAL',
            effective: { can_receive: false, reason: 'disabled' },
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      )
    })
    vi.stubGlobal('fetch', fetchMock)
    const result = await updateNotificationSettings({
      telegram_enabled: false,
      min_severity: 'CRITICAL',
    })
    expect(result.effective.can_receive).toBe(false)
    expect(result.effective.reason).toBe('disabled')
  })

  it('surfaces 401 on notification settings without inventing success', async () => {
    const fetchMock = vi.fn(async () =>
      new Response(JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Требуется авторизация' } }), {
        status: 401,
        headers: { 'Content-Type': 'application/json' },
      }),
    )
    vi.stubGlobal('fetch', fetchMock)
    await expect(fetchNotificationSettings()).rejects.toMatchObject({ status: 401 })
  })
})
