import { apiDelete, apiGet, apiPost, apiPut } from '@/services/http'

export type TelegramLinkStatus = {
  linked: boolean
  telegram_user_id?: string
  linked_at?: string
}

export type TelegramLinkToken = {
  token: string
  expires_at: string
  deep_link: string
}

export type NotificationMinSeverity = 'MEDIUM' | 'HIGH' | 'CRITICAL' | 'LOW'

export type NotificationSettings = {
  telegram_linked: boolean
  telegram_enabled: boolean
  min_severity: NotificationMinSeverity | string
  effective: {
    can_receive: boolean
    reason?: 'not_linked' | 'disabled' | 'unreachable' | string | null
  }
}

export type UpdateNotificationSettingsInput = {
  telegram_enabled: boolean
  min_severity: NotificationMinSeverity | string
}

export async function fetchTelegramLink(): Promise<TelegramLinkStatus> {
  return apiGet<TelegramLinkStatus>('/api/v1/telegram/link')
}

export async function createTelegramLinkToken(): Promise<TelegramLinkToken> {
  return apiPost<TelegramLinkToken>('/api/v1/telegram/link-token')
}

export async function unlinkTelegram(): Promise<{ ok: boolean }> {
  return apiDelete<{ ok: boolean }>('/api/v1/telegram/link')
}

export async function fetchNotificationSettings(): Promise<NotificationSettings> {
  return apiGet<NotificationSettings>('/api/v1/telegram/notification-settings')
}

export async function updateNotificationSettings(
  input: UpdateNotificationSettingsInput,
): Promise<NotificationSettings> {
  return apiPut<NotificationSettings>('/api/v1/telegram/notification-settings', input)
}
