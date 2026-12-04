import { describe, expect, it, vi } from 'vitest'
import {
  openTelegramBot,
  openTelegramDeepLink,
  TELEGRAM_PENDING_CONFIRMATION_MESSAGE,
  TELEGRAM_UNAVAILABLE_MESSAGE,
} from '@/auth/telegram'

describe('telegram helpers', () => {
  it('reports unavailable when deep link is empty', () => {
    const open = vi.fn()
    vi.stubGlobal('window', { open })
    expect(openTelegramDeepLink('')).toBe('unavailable')
    expect(openTelegramDeepLink(undefined)).toBe('unavailable')
    expect(open).not.toHaveBeenCalled()
    expect(TELEGRAM_UNAVAILABLE_MESSAGE).toMatch(/не настроен/i)
    vi.unstubAllGlobals()
  })

  it('opens backend deep link without inventing username', () => {
    const open = vi.fn()
    vi.stubGlobal('window', { open })
    const url = 'https://t.me/ndr_bot?start=ONE_TIME_TOKEN'
    expect(openTelegramDeepLink(url)).toBe('opened')
    expect(open).toHaveBeenCalledWith(url, '_blank', 'noopener,noreferrer')
    expect(openTelegramBot(url)).toBe('opened')
    vi.unstubAllGlobals()
  })

  it('pending confirmation message does not claim linked status', () => {
    expect(TELEGRAM_PENDING_CONFIRMATION_MESSAGE).toMatch(/следующего этапа/i)
    expect(TELEGRAM_PENDING_CONFIRMATION_MESSAGE.toLowerCase()).not.toContain('уже подключён')
  })
})
