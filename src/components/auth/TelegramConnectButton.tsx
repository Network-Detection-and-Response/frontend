import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { saveContinueIntent } from '@/auth/continueIntent'
import { openTelegramBot, TELEGRAM_UNAVAILABLE_MESSAGE } from '@/auth/telegram'
import { ActionButton } from '@/components/ui'
import { env } from '@/config/env'

type Props = {
  compact?: boolean
  className?: string
}

export function TelegramConnectButton({ compact = false, className }: Props) {
  const { status, refresh } = useAuth()
  const navigate = useNavigate()
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  async function onClick() {
    setNotice(null)
    setBusy(true)
    try {
      if (status === 'loading') return

      if (status !== 'authenticated') {
        saveContinueIntent('telegram')
        navigate('/login?continue=telegram')
        return
      }

      await refresh()
      const result = openTelegramBot(env.telegramBotUrl)
      if (result === 'unavailable') {
        setNotice(TELEGRAM_UNAVAILABLE_MESSAGE)
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className={className}>
      <ActionButton
        tone="secondary"
        icon="send"
        disabled={busy || status === 'loading'}
        onClick={() => void onClick()}
        title="Подключить уведомления в Telegram"
      >
        {compact ? 'Telegram' : 'Подключить уведомления в Telegram'}
      </ActionButton>
      {notice ? (
        <p className="mt-2 max-w-xs text-xs text-text-muted" role="status">
          {notice}
        </p>
      ) : null}
    </div>
  )
}
