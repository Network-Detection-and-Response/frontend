import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { openTelegramBot, TELEGRAM_UNAVAILABLE_MESSAGE } from '@/auth/telegram'
import { env } from '@/config/env'
import { ActionButton, Panel, SectionEyebrow } from '@/components/ui'
import { formatDateTime } from '@/lib/format'

export function AccountPage() {
  const { user, logout, refresh } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [notice, setNotice] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (params.get('connect') !== 'telegram') return
    void (async () => {
      await refresh()
      const result = openTelegramBot(env.telegramBotUrl)
      setNotice(result === 'opened' ? null : TELEGRAM_UNAVAILABLE_MESSAGE)
      const next = new URLSearchParams(params)
      next.delete('connect')
      setParams(next, { replace: true })
    })()
  }, [params, refresh, setParams])

  async function onTelegram() {
    setBusy(true)
    setNotice(null)
    try {
      await refresh()
      const result = openTelegramBot(env.telegramBotUrl)
      if (result === 'unavailable') {
        setNotice(TELEGRAM_UNAVAILABLE_MESSAGE)
      }
    } finally {
      setBusy(false)
    }
  }

  async function onLogout() {
    setBusy(true)
    try {
      await logout()
      // Full navigation avoids a race with RequireAuth redirecting to /login.
      window.location.replace('/dashboard')
    } catch {
      setBusy(false)
      navigate('/dashboard', { replace: true })
    }
  }

  if (!user) return null

  return (
    <div className="space-y-6">
      <div>
        <SectionEyebrow>Аккаунт</SectionEyebrow>
        <h2 className="font-display text-2xl font-bold tracking-tight">Личный кабинет</h2>
        <p className="mt-1 font-mono text-xs text-text-faint">
          Минимальный профиль пользователя NDR
        </p>
      </div>

      <Panel className="p-6">
        <dl className="grid gap-4 sm:grid-cols-2">
          <div>
            <dt className="font-mono text-[11px] tracking-wide text-text-faint uppercase">Имя</dt>
            <dd className="mt-1 text-sm text-text-primary">{user.name}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] tracking-wide text-text-faint uppercase">Никнейм</dt>
            <dd className="mt-1 text-sm text-text-primary">{user.nickname}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] tracking-wide text-text-faint uppercase">Логин</dt>
            <dd className="mt-1 text-sm text-text-primary">{user.login}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] tracking-wide text-text-faint uppercase">
              Дата регистрации
            </dt>
            <dd className="mt-1 text-sm text-text-primary">{formatDateTime(user.created_at)}</dd>
          </div>
          <div>
            <dt className="font-mono text-[11px] tracking-wide text-text-faint uppercase">
              Telegram
            </dt>
            <dd className="mt-1 text-sm text-text-muted">Не подключён</dd>
          </div>
        </dl>

        {notice ? (
          <p className="mt-5 rounded-xl border border-border-restrained bg-surface-elevated px-3 py-2 text-sm text-text-muted">
            {notice}
          </p>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          <ActionButton
            tone="primary"
            icon="send"
            disabled={busy}
            onClick={() => void onTelegram()}
          >
            Подключить уведомления в Telegram
          </ActionButton>
          <ActionButton tone="secondary" icon="logout" disabled={busy} onClick={() => void onLogout()}>
            Выйти
          </ActionButton>
        </div>
      </Panel>
    </div>
  )
}
