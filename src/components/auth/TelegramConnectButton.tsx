import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { saveContinueIntent } from '@/auth/continueIntent'
import { ActionButton } from '@/components/ui'

type Props = {
  compact?: boolean
  className?: string
}

export function TelegramConnectButton({ compact = false, className }: Props) {
  const { status } = useAuth()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)

  async function onClick() {
    setBusy(true)
    try {
      if (status === 'loading') return

      if (status !== 'authenticated') {
        saveContinueIntent('telegram')
        navigate('/login?continue=telegram')
        return
      }

      // Account page owns link-token issuance and honest pending-confirmation UX.
      navigate('/account?connect=telegram')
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
        title="Подключить Telegram"
      >
        {compact ? 'Telegram' : 'Подключить Telegram'}
      </ActionButton>
    </div>
  )
}
