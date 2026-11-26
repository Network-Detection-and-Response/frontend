function readBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') return fallback
  return value.trim().toLowerCase() !== 'false'
}

/**
 * API base URL.
 * - Empty / unset in the Compose image ⇒ same-origin (nginx proxies /api and /ws).
 * - Vite dev defaults to http://127.0.0.1:18080 (must match the browser hostname for cookies).
 */
const rawApiBase = import.meta.env.VITE_API_BASE_URL
const apiBaseUrl =
  rawApiBase === undefined || rawApiBase.trim() === ''
    ? ''
    : rawApiBase.replace(/\/$/, '')

export const env = {
  apiBaseUrl,
  // Default false for real API; set VITE_USE_MOCKS=true only for demo without Backend.
  useMocks: readBool(import.meta.env.VITE_USE_MOCKS, false),
  // Optional public URL of the Telegram bot. Empty ⇒ show "not connected yet".
  telegramBotUrl: (import.meta.env.VITE_TELEGRAM_BOT_URL ?? '').trim(),
} as const
