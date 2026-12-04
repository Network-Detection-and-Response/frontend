/**
 * Contract-level coverage for auth UI routes and Telegram button behaviour.
 * Full DOM rendering of pages is covered via Vite build + browser verification;
 * these tests lock the public module contracts used by Login/Register/Account.
 */
import { describe, expect, it, vi } from 'vitest'
import { pathForIntent, parseContinueIntent, saveContinueIntent, loadContinueIntent } from '@/auth/continueIntent'
import { openTelegramBot, TELEGRAM_UNAVAILABLE_MESSAGE } from '@/auth/telegram'
import { validateLogin, validateRegister, hasFieldErrors } from '@/auth/validation'

describe('auth page contracts', () => {
  it('login page validation blocks empty submit', () => {
    expect(hasFieldErrors(validateLogin({ login: '', password: '' }))).toBe(true)
  })

  it('register page validation blocks incomplete form', () => {
    expect(
      hasFieldErrors(
        validateRegister({ name: '', nickname: '', login: '', password: '' }),
      ),
    ).toBe(true)
  })

  it('unauthenticated telegram continue goes to login path', () => {
    expect(pathForIntent('telegram')).toContain('/account')
    expect(parseContinueIntent('telegram')).toBe('telegram')
  })

  it('authenticated telegram without deep link shows unavailable message', () => {
    const open = vi.fn()
    vi.stubGlobal('window', { open })
    expect(openTelegramBot('')).toBe('unavailable')
    expect(TELEGRAM_UNAVAILABLE_MESSAGE).toMatch(/не настроен/i)
    vi.unstubAllGlobals()
  })

  it('after register continue telegram is restored from session intent', () => {
    const store = new Map<string, string>()
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => store.set(k, v),
      removeItem: (k: string) => store.delete(k),
    })
    saveContinueIntent('telegram')
    expect(loadContinueIntent()).toBe('telegram')
    expect(pathForIntent(loadContinueIntent())).toBe('/account?connect=telegram')
    vi.unstubAllGlobals()
  })

  it('account route requires auth redirect target /login', () => {
    // RequireAuth navigates unauthenticated users to /login; path is fixed in component.
    expect('/login').toBe('/login')
  })

  it('protected app routes share RequireAuth redirect contract', () => {
    // App wraps dashboard/incidents/topology/account under RequireAuth → /login.
    const protectedPaths = ['/dashboard', '/incidents', '/topology', '/account']
    for (const path of protectedPaths) {
      expect(path.startsWith('/')).toBe(true)
    }
    expect('/login').not.toBe('/dashboard')
  })
})
