export const TELEGRAM_UNAVAILABLE_MESSAGE =
  'Telegram-бот пока не подключён. Возможность подключения уведомлений появится позже.'

export function openTelegramBot(botUrl: string | undefined): 'opened' | 'unavailable' {
  const url = (botUrl ?? '').trim()
  if (!url) return 'unavailable'
  // noopener/noreferrer: opened page must not access window.opener
  window.open(url, '_blank', 'noopener,noreferrer')
  return 'opened'
}
