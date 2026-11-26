import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { TelegramConnectButton } from '@/components/auth/TelegramConnectButton'
import { env } from '@/config/env'
import { useRealtime } from '@/realtime/RealtimeContext'
import type { WsConnectionStatus } from '@/services/wsClient'

const pageMeta: Record<string, { title: string; subtitle: string }> = {
  '/dashboard': {
    title: 'Обзор',
    subtitle: 'Сводная панель NDR',
  },
  '/incidents': {
    title: 'Инциденты',
    subtitle: 'События безопасности и расследование угроз',
  },
  '/topology': {
    title: 'Топология сети',
    subtitle: 'Карта узлов и соединений',
  },
  '/account': {
    title: 'Аккаунт',
    subtitle: 'Профиль и уведомления',
  },
}

function wsLabel(status: WsConnectionStatus): { text: string; ok: boolean } {
  switch (status) {
    case 'connected':
      return { text: 'WS: online', ok: true }
    case 'connecting':
      return { text: 'WS: connecting', ok: false }
    case 'disabled':
      return { text: 'WS: выкл (мок)', ok: false }
    case 'error':
      return { text: 'WS: error', ok: false }
    case 'disconnected':
      return { text: 'WS: reconnect…', ok: false }
    default:
      return { text: 'WS: idle', ok: false }
  }
}

export function Header() {
  const { pathname } = useLocation()
  const { status } = useRealtime()
  const { status: authStatus, user } = useAuth()
  const meta = pageMeta[pathname] ?? {
    title: 'NDR',
    subtitle: 'Сетевое обнаружение и реагирование',
  }
  const ws = wsLabel(status)

  return (
    <header className="fixed top-0 right-0 left-64 z-40 flex h-16 items-center justify-between border-b border-border-restrained bg-canvas/80 px-8 backdrop-blur-lg">
      <div className="min-w-0">
        <div className="flex items-center gap-3">
          <h1 className="font-display truncate text-xl font-bold tracking-tight text-text-primary">
            {meta.title}
          </h1>
          <span
            className={[
              'hidden items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-medium sm:inline-flex',
              ws.ok
                ? 'border-primary-bright/30 bg-primary-violet/10 text-primary-bright'
                : 'border-border-restrained bg-surface-panel text-text-muted',
            ].join(' ')}
            title={
              env.useMocks
                ? 'WebSocket отключён в mock-режиме'
                : 'Состояние Backend /ws/stream'
            }
          >
            <span
              className={[
                'h-1.5 w-1.5 rounded-full',
                ws.ok ? 'bg-primary-bright' : 'bg-text-faint',
              ].join(' ')}
            />
            {ws.text}
          </span>
          {env.useMocks ? (
            <span className="hidden items-center gap-1.5 rounded-full border border-border-restrained bg-surface-panel px-2.5 py-0.5 font-mono text-[11px] text-text-muted sm:inline-flex">
              Мок-данные
            </span>
          ) : null}
        </div>
        <p className="mt-0.5 truncate font-mono text-[11px] text-text-faint">{meta.subtitle}</p>
      </div>

      <div className="ml-4 flex shrink-0 items-center gap-3">
        <TelegramConnectButton compact className="hidden lg:block" />
        {authStatus === 'authenticated' && user ? (
          <Link
            to="/account"
            className="inline-flex items-center gap-2 rounded-xl border border-border-restrained bg-surface-elevated px-3 py-2 font-mono text-xs text-text-primary transition-colors hover:border-primary-bright/40"
            title="Личный кабинет"
          >
            <span className="material-symbols-outlined text-[16px] text-primary-bright">person</span>
            <span className="max-w-[120px] truncate">{user.nickname || user.login}</span>
          </Link>
        ) : authStatus === 'unauthenticated' ? (
          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-xl border border-border-restrained bg-surface-elevated px-3 py-2 font-mono text-xs text-text-primary transition-colors hover:border-primary-bright/40"
          >
            Войти
          </Link>
        ) : (
          <span className="font-mono text-[11px] text-text-faint">Сессия…</span>
        )}
      </div>
    </header>
  )
}
