import { NavLink } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import { TelegramConnectButton } from '@/components/auth/TelegramConnectButton'
import { env } from '@/config/env'
import { useRealtime } from '@/realtime/RealtimeContext'

type NavItem = {
  to: string
  label: string
  icon: string
  end?: boolean
}

const primaryNav: NavItem[] = [
  { to: '/dashboard', label: 'Обзор', icon: 'query_stats', end: true },
  { to: '/incidents', label: 'Инциденты', icon: 'shield_with_heart' },
  { to: '/topology', label: 'Топология сети', icon: 'hub' },
]

function navClassName({ isActive }: { isActive: boolean }) {
  return [
    'group flex items-center justify-between rounded-lg px-3.5 py-2.5 transition-colors',
    isActive
      ? 'border-l-2 border-primary-bright bg-surface-panel text-text-primary shadow-[inset_0_1px_0_rgb(255_255_255/0.03)]'
      : 'text-text-muted hover:bg-surface-panel/60 hover:text-text-primary',
  ].join(' ')
}

export function Sidebar() {
  const { status } = useRealtime()
  const { status: authStatus } = useAuth()
  const modeLabel = env.useMocks ? 'Мок-данные' : 'Real API'
  const engineLabel =
    status === 'connected' ? 'LIVE' : env.useMocks ? 'MOCK' : 'REST'

  return (
    <aside className="fixed top-0 left-0 z-50 flex h-screen w-64 flex-col justify-between border-r border-border-restrained bg-canvas-sub/95 p-5 backdrop-blur-xl">
      <div className="space-y-6">
        <div className="flex items-center gap-3.5 px-1 py-1">
          <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-xl border border-border-violet-glow bg-surface-panel shadow-(--shadow-violet-glow)">
            <div className="absolute inset-0 bg-linear-to-tr from-accent-rose/20 via-primary-violet/20 to-transparent" />
            <span className="material-symbols-outlined relative z-10 text-[22px] text-primary-bright">
              hub
            </span>
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-display text-xl font-extrabold tracking-wider text-text-primary uppercase">
                NDR
              </span>
              <span className="rounded border border-primary-violet/30 bg-primary-violet/15 px-1.5 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-primary-bright">
                CORE
              </span>
            </div>
            <div className="font-mono text-[10px] tracking-wider text-text-faint uppercase">
              Сетевое обнаружение и реагирование
            </div>
          </div>
        </div>

        <nav aria-label="Основная навигация" className="mt-6 space-y-1">
          {primaryNav.map((item) => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navClassName}>
              {({ isActive }) => (
                <div className="flex items-center gap-3">
                  <span
                    className={[
                      'material-symbols-outlined text-[19px]',
                      isActive
                        ? 'text-primary-bright'
                        : 'text-text-faint group-hover:text-text-primary',
                    ].join(' ')}
                  >
                    {item.icon}
                  </span>
                  <span className="text-sm font-medium tracking-tight">{item.label}</span>
                </div>
              )}
            </NavLink>
          ))}
          {authStatus === 'authenticated' ? (
            <NavLink to="/account" className={navClassName}>
              {({ isActive }) => (
                <div className="flex items-center gap-3">
                  <span
                    className={[
                      'material-symbols-outlined text-[19px]',
                      isActive
                        ? 'text-primary-bright'
                        : 'text-text-faint group-hover:text-text-primary',
                    ].join(' ')}
                  >
                    person
                  </span>
                  <span className="text-sm font-medium tracking-tight">Аккаунт</span>
                </div>
              )}
            </NavLink>
          ) : null}
        </nav>
      </div>

      <div className="space-y-3 border-t border-border-restrained pt-4">
        <TelegramConnectButton />
        <div className="space-y-2 rounded-xl border border-border-restrained/80 bg-surface-panel/70 p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span
                className={[
                  'h-1.5 w-1.5 rounded-full',
                  status === 'connected'
                    ? 'animate-pulse bg-primary-bright'
                    : 'bg-text-faint',
                ].join(' ')}
              />
              <span className="font-mono text-[11px] tracking-wider text-text-primary uppercase">
                Статус движка
              </span>
            </div>
            <span className="font-mono text-[11px] font-bold text-primary-bright uppercase">
              {engineLabel}
            </span>
          </div>
          <div className="flex items-center justify-between pt-1 font-mono text-[10px] text-text-faint">
            <span>Режим:</span>
            <span className="text-text-primary">{modeLabel}</span>
          </div>
        </div>
      </div>
    </aside>
  )
}
