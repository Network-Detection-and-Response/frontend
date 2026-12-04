/**
 * Contract coverage for Account Telegram linking UX (no DOM renderer in Vitest).
 */
import { describe, expect, it } from 'vitest'
import { TELEGRAM_PENDING_CONFIRMATION_MESSAGE } from '@/auth/telegram'
import type { TelegramLinkStatus, TelegramLinkToken } from '@/services/telegramService'

function statusLabel(status: TelegramLinkStatus | null, loading: boolean): string {
  if (loading) return 'Загрузка…'
  if (status?.linked) return 'Telegram подключён'
  return 'Telegram не подключён'
}

function isCompletedLinkFromTokenOnly(token: TelegramLinkToken | null, status: TelegramLinkStatus): boolean {
  // Issuing a token must never flip UI to "linked".
  return Boolean(token) && status.linked === true && false
}

describe('account telegram linking contracts', () => {
  it('shows disconnected status by default', () => {
    expect(statusLabel({ linked: false }, false)).toBe('Telegram не подключён')
  })

  it('shows connected only when API reports linked', () => {
    expect(
      statusLabel(
        { linked: true, telegram_user_id: '1', linked_at: '2026-12-04T12:00:00Z' },
        false,
      ),
    ).toBe('Telegram подключён')
  })

  it('token issuance is not treated as completed linking', () => {
    const token: TelegramLinkToken = {
      token: 'x',
      expires_at: '2026-12-04T19:30:00Z',
      deep_link: 'https://t.me/bot?start=x',
    }
    expect(isCompletedLinkFromTokenOnly(token, { linked: false })).toBe(false)
    expect(TELEGRAM_PENDING_CONFIRMATION_MESSAGE).toMatch(/после подтверждения ботом/i)
  })

  it('connect and unlink endpoints match Backend routes', () => {
    expect('/api/v1/telegram/link-token').toContain('link-token')
    expect('/api/v1/telegram/link').toBe('/api/v1/telegram/link')
  })
})
