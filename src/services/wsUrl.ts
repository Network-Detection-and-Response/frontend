import { env } from '@/config/env'

/** Build WebSocket URL for Backend `/ws/stream` from VITE_API_BASE_URL. */
export function buildWsStreamUrl(apiBaseUrl = env.apiBaseUrl): string {
  const base = apiBaseUrl.replace(/\/$/, '')

  // Same-origin Compose/nginx: derive ws(s) from the current page host.
  if (!base) {
    if (typeof window !== 'undefined' && window.location?.host) {
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
      return `${proto}//${window.location.host}/ws/stream`
    }
    return '/ws/stream'
  }

  if (base.startsWith('https://')) {
    return `${base.replace(/^https/, 'wss')}/ws/stream`
  }
  if (base.startsWith('http://')) {
    return `${base.replace(/^http/, 'ws')}/ws/stream`
  }
  // Relative / already-ws base
  if (base.startsWith('wss://') || base.startsWith('ws://')) {
    return `${base}/ws/stream`
  }
  return `ws://${base}/ws/stream`
}
