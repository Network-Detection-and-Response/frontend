import { afterEach, describe, expect, it, vi } from 'vitest'
import { openTelegramBot, TELEGRAM_UNAVAILABLE_MESSAGE } from '@/auth/telegram'

describe('telegram connect helper', () => {
  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('returns unavailable when URL is empty', () => {
    const open = vi.fn()
    vi.stubGlobal('window', { open })
    expect(openTelegramBot('')).toBe('unavailable')
    expect(openTelegramBot(undefined)).toBe('unavailable')
    expect(open).not.toHaveBeenCalled()
    expect(TELEGRAM_UNAVAILABLE_MESSAGE).toMatch(/не подключён/i)
  })

  it('opens bot URL with noopener', () => {
    const open = vi.fn()
    vi.stubGlobal('window', { open })
    expect(openTelegramBot('https://t.me/example_bot')).toBe('opened')
    expect(open).toHaveBeenCalledWith(
      'https://t.me/example_bot',
      '_blank',
      'noopener,noreferrer',
    )
  })
})
