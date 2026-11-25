import { buildWsStreamUrl } from '@/services/wsUrl'
import type { WsEnvelope, WsEventType } from '@/services/apiTypes'

export type WsConnectionStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'disconnected'
  | 'error'
  | 'disabled'

export type WsClientOptions = {
  url?: string
  /** Base delay between reconnect attempts (ms). */
  reconnectBaseMs?: number
  /** Cap for exponential backoff (ms). */
  reconnectMaxMs?: number
  /** Max reconnect attempts; 0 = unlimited. */
  maxRetries?: number
  onStatus?: (status: WsConnectionStatus) => void
  onEvent?: (event: WsEnvelope) => void
  onError?: (error: Event) => void
}

const KNOWN_TYPES: WsEventType[] = [
  'FLOW_STATS',
  'INCIDENT_ALERT',
  'TOPOLOGY_UPDATED',
]

function parseEnvelope(raw: string): WsEnvelope | null {
  try {
    const parsed = JSON.parse(raw) as WsEnvelope
    if (!parsed || typeof parsed.type !== 'string') return null
    if (!KNOWN_TYPES.includes(parsed.type as WsEventType)) return null
    return parsed
  } catch {
    return null
  }
}

/**
 * Singleton-friendly WebSocket client with reconnect backoff.
 * Callers must use one shared instance (RealtimeProvider) to avoid duplicate sockets.
 */
export class NdrWebSocketClient {
  private socket: WebSocket | null = null
  private disposed = false
  private retries = 0
  private reconnectTimer: number | null = null
  private readonly opts: Required<
    Pick<WsClientOptions, 'reconnectBaseMs' | 'reconnectMaxMs' | 'maxRetries'>
  > &
    WsClientOptions
  private readonly url: string

  constructor(options: WsClientOptions = {}) {
    this.opts = {
      reconnectBaseMs: options.reconnectBaseMs ?? 1000,
      reconnectMaxMs: options.reconnectMaxMs ?? 15_000,
      maxRetries: options.maxRetries ?? 0,
      ...options,
    }
    this.url = options.url ?? buildWsStreamUrl()
  }

  get readyState(): number | null {
    return this.socket?.readyState ?? null
  }

  connect(): void {
    if (this.disposed) return
    if (
      this.socket &&
      (this.socket.readyState === WebSocket.OPEN ||
        this.socket.readyState === WebSocket.CONNECTING)
    ) {
      return
    }

    this.opts.onStatus?.('connecting')
    const socket = new WebSocket(this.url)
    this.socket = socket

    socket.onopen = () => {
      if (this.disposed || this.socket !== socket) return
      this.retries = 0
      this.opts.onStatus?.('connected')
    }

    socket.onmessage = (ev) => {
      if (this.disposed || this.socket !== socket) return
      if (typeof ev.data !== 'string') return
      const envelope = parseEnvelope(ev.data)
      if (envelope) this.opts.onEvent?.(envelope)
    }

    socket.onerror = (ev) => {
      if (this.disposed || this.socket !== socket) return
      this.opts.onError?.(ev)
      this.opts.onStatus?.('error')
    }

    socket.onclose = () => {
      if (this.socket === socket) this.socket = null
      if (this.disposed) {
        this.opts.onStatus?.('disconnected')
        return
      }
      this.opts.onStatus?.('disconnected')
      this.scheduleReconnect()
    }
  }

  private scheduleReconnect(): void {
    if (this.disposed) return
    if (this.opts.maxRetries > 0 && this.retries >= this.opts.maxRetries) {
      this.opts.onStatus?.('error')
      return
    }
    if (this.reconnectTimer != null) return

    const attempt = this.retries
    this.retries += 1
    const delay = Math.min(
      this.opts.reconnectBaseMs * 2 ** attempt,
      this.opts.reconnectMaxMs,
    )

    this.reconnectTimer = window.setTimeout(() => {
      this.reconnectTimer = null
      this.connect()
    }, delay)
  }

  disconnect(): void {
    this.disposed = true
    if (this.reconnectTimer != null) {
      window.clearTimeout(this.reconnectTimer)
      this.reconnectTimer = null
    }
    if (this.socket) {
      this.socket.onopen = null
      this.socket.onmessage = null
      this.socket.onerror = null
      this.socket.onclose = null
      this.socket.close()
      this.socket = null
    }
    this.opts.onStatus?.('disconnected')
  }
}
