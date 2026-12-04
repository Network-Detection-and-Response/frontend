import { useCallback, useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import {
  openTelegramDeepLink,
  TELEGRAM_PENDING_CONFIRMATION_MESSAGE,
  TELEGRAM_UNAVAILABLE_MESSAGE,
} from '@/auth/telegram'
import { ActionButton, Panel, SectionEyebrow } from '@/components/ui'
import { formatDateTime } from '@/lib/format'
import { ApiClientError } from '@/services/types'
import { AccountNotifications } from '@/pages/AccountNotifications'
import {
  createTelegramLinkToken,
  fetchTelegramLink,
  unlinkTelegram,
  type TelegramLinkStatus,
  type TelegramLinkToken,
} from '@/services/telegramService'

export function AccountPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const [notice, setNotice] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [linkStatus, setLinkStatus] = useState<TelegramLinkStatus | null>(null)
  const [linkLoading, setLinkLoading] = useState(true)
  const [issuedToken, setIssuedToken] = useState<TelegramLinkToken | null>(null)

  const reloadLink = useCallback(async () => {
    setLinkLoading(true)
    setError(null)
    try {
      const status = await fetchTelegramLink()
      setLinkStatus(status)
      if (status.linked) {
        setIssuedToken(null)
      }
    } catch (err) {
      setLinkStatus(null)
      setError(err instanceof ApiClientError ? err.message : 'Не удалось загрузить статус Telegram')
    } finally {
      setLinkLoading(false)
    }
  }, [])

  useEffect(() => {
    void reloadLink()
  }, [reloadLink])

  useEffect(() => {
    const onFocus = () => {
      void reloadLink()
    }
    window.addEventListener('focus', onFocus)
    document.addEventListener('visibilitychange', onFocus)
    return () => {
      window.removeEventListener('focus', onFocus)
      document.removeEventListener('visibilitychange', onFocus)
    }
  }, [reloadLink])

  // While a deep link is outstanding, poll status so return-from-Telegram updates UI
  // without requiring a manual refresh (still only shows linked after Consume succeeds).
  useEffect(() => {
    if (!issuedToken || linkStatus?.linked) return
    const id = window.setInterval(() => {
      void reloadLink()
    }, 3000)
    return () => window.clearInterval(id)
  }, [issuedToken, linkStatus?.linked, reloadLink])

  const issueLinkToken = useCallback(async () => {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      const token = await createTelegramLinkToken()
      setIssuedToken(token)
      setNotice(TELEGRAM_PENDING_CONFIRMATION_MESSAGE)
      const opened = openTelegramDeepLink(token.deep_link)
      if (opened === 'unavailable') {
        setError(TELEGRAM_UNAVAILABLE_MESSAGE)
      }
    } catch (err) {
      setIssuedToken(null)
      if (err instanceof ApiClientError) {
        if (err.status === 503 || err.code === 'CONFIGURATION_ERROR') {
          setError(TELEGRAM_UNAVAILABLE_MESSAGE)
        } else {
          setError(err.message)
        }
      } else {
        setError('Не удалось создать ссылку для привязки Telegram')
      }
    } finally {
      setBusy(false)
    }
  }, [])

  useEffect(() => {
    if (params.get('connect') !== 'telegram') return
    if (linkLoading) return

    const next = new URLSearchParams(params)
    next.delete('connect')
    setParams(next, { replace: true })

    if (linkStatus?.linked) return
    void issueLinkToken()
  }, [params, setParams, issueLinkToken, linkStatus?.linked, linkLoading])

  async function onUnlink() {
    setBusy(true)
    setError(null)
    setNotice(null)
    try {
      await unlinkTelegram()
      setIssuedToken(null)
      await reloadLink()
      setNotice('Telegram отключён от аккаунта NDR.')
    } catch (err) {
      setError(err instanceof ApiClientError ? err.message : 'Не удалось отключить Telegram')
    } finally {
      setBusy(false)
    }
  }

  async function onLogout() {
    setBusy(true)
    try {
      await logout()
      window.location.replace('/login')
    } catch {
      setBusy(false)
      navigate('/login', { replace: true })
    }
  }

  if (!user) return null

  const linked = linkStatus?.linked === true
  const telegramLabel = linkLoading
    ? 'Загрузка…'
    : linked
      ? 'Telegram подключён'
      : 'Telegram не подключён'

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
          <div className="sm:col-span-2">
            <dt className="font-mono text-[11px] tracking-wide text-text-faint uppercase">
              Telegram
            </dt>
            <dd className="mt-1 text-sm text-text-primary">{telegramLabel}</dd>
            {linked && linkStatus?.telegram_user_id ? (
              <dd className="mt-1 font-mono text-xs text-text-muted">
                ID: {linkStatus.telegram_user_id}
                {linkStatus.linked_at ? ` · с ${formatDateTime(linkStatus.linked_at)}` : ''}
              </dd>
            ) : null}
          </div>
        </dl>

        {error ? (
          <p
            className="mt-5 rounded-xl border border-border-restrained bg-surface-elevated px-3 py-2 text-sm text-text-primary"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {notice ? (
          <p className="mt-5 rounded-xl border border-border-restrained bg-surface-elevated px-3 py-2 text-sm text-text-muted">
            {notice}
          </p>
        ) : null}

        {issuedToken && !linked ? (
          <div className="mt-5 space-y-2 rounded-xl border border-border-restrained bg-surface-elevated px-3 py-3 text-sm text-text-muted">
            <p>
              Ссылка действует до{' '}
              <span className="font-mono text-text-primary">
                {formatDateTime(issuedToken.expires_at)}
              </span>
              .
            </p>
            <a
              href={issuedToken.deep_link}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex text-sm text-text-primary underline underline-offset-2"
            >
              Открыть Telegram-бота
            </a>
          </div>
        ) : null}

        <div className="mt-6 flex flex-wrap gap-3">
          {!linked ? (
            <ActionButton
              tone="primary"
              icon="send"
              disabled={busy || linkLoading}
              onClick={() => void issueLinkToken()}
            >
              Подключить Telegram
            </ActionButton>
          ) : (
            <ActionButton
              tone="critical"
              icon="link_off"
              disabled={busy || linkLoading}
              onClick={() => void onUnlink()}
            >
              Отключить Telegram
            </ActionButton>
          )}
          <ActionButton tone="secondary" icon="logout" disabled={busy} onClick={() => void onLogout()}>
            Выйти
          </ActionButton>
        </div>
      </Panel>

      <AccountNotifications
        telegramLinked={linked}
        linkLoading={linkLoading}
        linkBusy={busy}
        onRequestLink={() => void issueLinkToken()}
      />
    </div>
  )
}
