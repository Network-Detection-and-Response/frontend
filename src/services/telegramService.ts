import { apiDelete, apiGet, apiPost } from '@/services/http'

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

export async function fetchTelegramLink(): Promise<TelegramLinkStatus> {
  return apiGet<TelegramLinkStatus>('/api/v1/telegram/link')
}

export async function createTelegramLinkToken(): Promise<TelegramLinkToken> {
  return apiPost<TelegramLinkToken>('/api/v1/telegram/link-token')
}

export async function unlinkTelegram(): Promise<{ ok: boolean }> {
  return apiDelete<{ ok: boolean }>('/api/v1/telegram/link')
}
