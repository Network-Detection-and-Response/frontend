import { useCallback, useEffect, useState } from 'react'
import { ActionButton, Panel, SectionEyebrow } from '@/components/ui'
import { ApiClientError } from '@/services/types'
import {
  fetchNotificationSettings,
  updateNotificationSettings,
  type NotificationMinSeverity,
  type NotificationSettings,
} from '@/services/telegramService'

const SEVERITY_OPTIONS: Array<{ value: Exclude<NotificationMinSeverity, 'LOW'>; label: string }> = [
  { value: 'MEDIUM', label: 'MEDIUM и выше' },
  { value: 'HIGH', label: 'HIGH и выше (по умолчанию)' },
  { value: 'CRITICAL', label: 'только CRITICAL' },
]

type AccountNotificationsProps = {
  telegramLinked: boolean
  linkLoading: boolean
  onRequestLink: () => void
  linkBusy: boolean
}

export function notificationEffectiveMessage(settings: NotificationSettings | null): string {
  if (!settings) return ''
  if (settings.effective.can_receive) {
    return 'Вы будете получать персональные уведомления о новых инцидентах согласно порогу серьёзности.'
  }
  switch (settings.effective.reason) {
    case 'not_linked':
      return 'Сначала подключите Telegram-бота — без привязки отправка невозможна.'
    case 'disabled':
      return 'Уведомления отключены. Привязка Telegram сохраняется.'
    case 'unreachable':
      return 'Telegram недоступен для доставки (бот заблокирован или чат недоступен). Переподключите Telegram.'
    default:
      return 'Сейчас получение уведомлений недоступно.'
  }
}

export function AccountNotifications({
  telegramLinked,
  linkLoading,
  onRequestLink,
  linkBusy,
}: AccountNotificationsProps) {
  const [settings, setSettings] = useState<NotificationSettings | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [notice, setNotice] = useState<string | null>(null)

  const reload = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const next = await fetchNotificationSettings()
      setSettings(next)
    } catch (err) {
      setSettings(null)
      setError(err instanceof ApiClientError ? err.message : 'Не удалось загрузить настройки уведомлений')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void reload()
  }, [reload, telegramLinked])

  async function save(nextEnabled: boolean, nextSeverity: string) {
    setSaving(true)
    setError(null)
    setNotice(null)
    try {
      const saved = await updateNotificationSettings({
        telegram_enabled: nextEnabled,
        min_severity: nextSeverity,
      })
      setSettings(saved)
      setNotice('Настройки уведомлений сохранены.')
    } catch (err) {
      if (err instanceof ApiClientError) {
        if (err.status === 401) {
          setError('Сессия истекла. Войдите снова.')
        } else {
          setError(err.message)
        }
      } else {
        setError('Не удалось сохранить настройки уведомлений')
      }
    } finally {
      setSaving(false)
    }
  }

  const enabled = settings?.telegram_enabled ?? true
  const severity = (settings?.min_severity as NotificationMinSeverity | undefined) ?? 'HIGH'
  const busy = loading || saving || linkBusy || linkLoading

  return (
    <Panel className="p-6">
      <SectionEyebrow>Уведомления</SectionEyebrow>
      <h3 className="mt-1 font-display text-lg font-semibold tracking-tight text-text-primary">
        Уведомления в Telegram
      </h3>
      <p className="mt-1 text-sm text-text-muted">
        Управление персональными оповещениями о новых инцидентах. Настройки хранятся на сервере NDR.
      </p>

      {loading ? (
        <p className="mt-5 text-sm text-text-muted">Загрузка настроек…</p>
      ) : null}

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

      {!loading && settings ? (
        <div className="mt-5 space-y-4">
          <dl className="grid gap-3 sm:grid-cols-2">
            <div>
              <dt className="font-mono text-[11px] tracking-wide text-text-faint uppercase">
                Telegram
              </dt>
              <dd className="mt-1 text-sm text-text-primary">
                {settings.telegram_linked ? 'Привязан' : 'Не привязан'}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] tracking-wide text-text-faint uppercase">
                Фактический статус
              </dt>
              <dd className="mt-1 text-sm text-text-primary">
                {settings.effective.can_receive ? 'Может получать уведомления' : 'Получение недоступно'}
              </dd>
            </div>
          </dl>

          <p className="text-sm text-text-muted">{notificationEffectiveMessage(settings)}</p>

          {!settings.telegram_linked ? (
            <ActionButton
              tone="primary"
              icon="send"
              disabled={busy}
              onClick={() => onRequestLink()}
            >
              Подключить Telegram
            </ActionButton>
          ) : (
            <div className="space-y-4">
              <label className="flex cursor-pointer items-start gap-3">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-border-restrained bg-canvas-sub text-primary-violet focus:ring-primary-violet/40"
                  checked={enabled}
                  disabled={busy}
                  onChange={(e) => void save(e.target.checked, severity)}
                />
                <span>
                  <span className="block text-sm text-text-primary">
                    Получать уведомления в Telegram
                  </span>
                  <span className="mt-0.5 block text-xs text-text-muted">
                    Отключение не удаляет привязку аккаунта.
                  </span>
                </span>
              </label>

              <label className="block space-y-1.5">
                <span className="font-mono text-[11px] tracking-wide text-text-faint uppercase">
                  Минимальная серьёзность
                </span>
                <select
                  value={severity === 'LOW' ? 'MEDIUM' : severity}
                  disabled={busy || !enabled}
                  onChange={(e) => void save(enabled, e.target.value)}
                  className="w-full max-w-md cursor-pointer rounded-lg border border-border-restrained bg-canvas-sub py-2 pr-7 pl-2.5 font-mono text-[11px] text-text-primary focus:border-primary-violet focus:outline-none disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {SEVERITY_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </label>

              {saving ? (
                <p className="text-xs text-text-muted">Сохранение…</p>
              ) : null}
            </div>
          )}
        </div>
      ) : null}

      {!loading && !settings && !error ? (
        <p className="mt-5 text-sm text-text-muted">Настройки недоступны.</p>
      ) : null}
    </Panel>
  )
}
