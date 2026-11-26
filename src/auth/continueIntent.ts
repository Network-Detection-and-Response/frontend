/** Allowed post-login continue intents. Never accept arbitrary URLs. */
export type ContinueIntent = 'telegram' | 'account' | 'dashboard' | null

const ALLOWED: ReadonlySet<string> = new Set(['telegram', 'account', 'dashboard'])

const STORAGE_KEY = 'ndr.auth.continue'

export function parseContinueIntent(raw: string | null | undefined): ContinueIntent {
  if (!raw) return null
  const value = raw.trim().toLowerCase()
  if (!ALLOWED.has(value)) return null
  return value as ContinueIntent
}

export function saveContinueIntent(intent: ContinueIntent): void {
  if (typeof sessionStorage === 'undefined') return
  if (!intent) {
    sessionStorage.removeItem(STORAGE_KEY)
    return
  }
  sessionStorage.setItem(STORAGE_KEY, intent)
}

export function loadContinueIntent(): ContinueIntent {
  if (typeof sessionStorage === 'undefined') return null
  return parseContinueIntent(sessionStorage.getItem(STORAGE_KEY))
}

export function clearContinueIntent(): void {
  if (typeof sessionStorage === 'undefined') return
  sessionStorage.removeItem(STORAGE_KEY)
}

export function pathForIntent(intent: ContinueIntent): string {
  switch (intent) {
    case 'account':
      return '/account'
    case 'telegram':
      return '/account?connect=telegram'
    case 'dashboard':
    default:
      return '/dashboard'
  }
}
