export const TELEGRAM_UNAVAILABLE_MESSAGE =
  'Telegram-бот пока не настроен. Задайте TELEGRAM_BOT_USERNAME на Backend и повторите попытку.'

export const TELEGRAM_PENDING_CONFIRMATION_MESSAGE =
  'Ссылка для запуска бота создана. Фактическое подтверждение привязки станет доступно после следующего этапа (обработка /start TOKEN ботом). Пока статус «Telegram подключён» не меняется.'

export function openTelegramDeepLink(url: string | undefined): 'opened' | 'unavailable' {
  const trimmed = (url ?? '').trim()
  if (!trimmed) return 'unavailable'
  window.open(trimmed, '_blank', 'noopener,noreferrer')
  return 'opened'
}

/** @deprecated Prefer openTelegramDeepLink with Backend-issued deep_link. */
export function openTelegramBot(botUrl: string | undefined): 'opened' | 'unavailable' {
  return openTelegramDeepLink(botUrl)
}
