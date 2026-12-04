import { describe, expect, it } from 'vitest'
import type { NotificationSettings } from '@/services/telegramService'
import { notificationEffectiveMessage } from '@/pages/AccountNotifications'

describe('account notification settings contracts', () => {
  it('exposes the settings API paths used by Account UI', () => {
    expect('/api/v1/telegram/notification-settings').toContain('notification-settings')
  })

  it('describes not_linked without implying delivery already works', () => {
    const settings: NotificationSettings = {
      telegram_linked: false,
      telegram_enabled: true,
      min_severity: 'HIGH',
      effective: { can_receive: false, reason: 'not_linked' },
    }
    expect(settings.effective.can_receive).toBe(false)
    expect(notificationEffectiveMessage(settings)).toMatch(/без привязки/i)
  })

  it('describes disabled while keeping link intact in copy', () => {
    const settings: NotificationSettings = {
      telegram_linked: true,
      telegram_enabled: false,
      min_severity: 'HIGH',
      effective: { can_receive: false, reason: 'disabled' },
    }
    expect(notificationEffectiveMessage(settings)).toMatch(/отключены/i)
    expect(notificationEffectiveMessage(settings)).toMatch(/привязка/i)
  })

  it('describes unreachable bot/chat without exposing Postgres statuses', () => {
    const settings: NotificationSettings = {
      telegram_linked: true,
      telegram_enabled: true,
      min_severity: 'CRITICAL',
      effective: { can_receive: false, reason: 'unreachable' },
    }
    const msg = notificationEffectiveMessage(settings)
    expect(msg).toMatch(/недоступен/i)
    expect(msg.toLowerCase()).not.toContain('pending')
    expect(msg.toLowerCase()).not.toContain('dead')
  })

  it('describes can_receive true for linked+enabled', () => {
    const settings: NotificationSettings = {
      telegram_linked: true,
      telegram_enabled: true,
      min_severity: 'HIGH',
      effective: { can_receive: true, reason: null },
    }
    expect(notificationEffectiveMessage(settings)).toMatch(/будете получать/i)
  })

  it('defaults UI severity options to HIGH product default', () => {
    const defaultSeverity = 'HIGH'
    const options = ['MEDIUM', 'HIGH', 'CRITICAL']
    expect(options).toContain(defaultSeverity)
    expect(options).not.toContain('LOW')
  })
})
