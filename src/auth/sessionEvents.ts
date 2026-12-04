/** Dispatched when a cookie-authenticated API call receives HTTP 401. */
export const AUTH_EXPIRED_EVENT = 'ndr:auth-expired'

export function notifyAuthExpired(): void {
  if (typeof window === 'undefined') return
  window.dispatchEvent(new CustomEvent(AUTH_EXPIRED_EVENT))
}
