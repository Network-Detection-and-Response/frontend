import { beforeEach, describe, expect, it, vi } from 'vitest'
import {
  clearContinueIntent,
  loadContinueIntent,
  parseContinueIntent,
  pathForIntent,
  saveContinueIntent,
} from '@/auth/continueIntent'

describe('continue intent', () => {
  beforeEach(() => {
    const store = new Map<string, string>()
    vi.stubGlobal('sessionStorage', {
      getItem: (k: string) => store.get(k) ?? null,
      setItem: (k: string, v: string) => {
        store.set(k, v)
      },
      removeItem: (k: string) => {
        store.delete(k)
      },
    })
  })

  it('allows only known intents', () => {
    expect(parseContinueIntent('telegram')).toBe('telegram')
    expect(parseContinueIntent('account')).toBe('account')
    expect(parseContinueIntent('https://evil.example')).toBeNull()
    expect(parseContinueIntent('/dashboard')).toBeNull()
  })

  it('persists and clears intent', () => {
    saveContinueIntent('telegram')
    expect(loadContinueIntent()).toBe('telegram')
    clearContinueIntent()
    expect(loadContinueIntent()).toBeNull()
  })

  it('maps intent to internal paths', () => {
    expect(pathForIntent('telegram')).toBe('/account?connect=telegram')
    expect(pathForIntent('account')).toBe('/account')
    expect(pathForIntent('dashboard')).toBe('/dashboard')
  })
})
