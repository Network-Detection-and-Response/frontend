import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { useAuth } from '@/auth/AuthContext'
import { env } from '@/config/env'
import type { WsEnvelope, WsEventType } from '@/services/apiTypes'
import {
  NdrWebSocketClient,
  type WsConnectionStatus,
} from '@/services/wsClient'

type RealtimeContextValue = {
  status: WsConnectionStatus
  lastEvent: WsEnvelope | null
  /** Debounced/coalesced refresh token for REST views. */
  refreshEpoch: number
  enabled: boolean
}

const RealtimeContext = createContext<RealtimeContextValue>({
  status: 'idle',
  lastEvent: null,
  refreshEpoch: 0,
  enabled: false,
})

const TELEMETRY_TYPES: WsEventType[] = ['FLOW_STATS', 'TOPOLOGY_UPDATED']
const CRITICAL_TYPES: WsEventType[] = ['INCIDENT_ALERT']
const TELEMETRY_DEBOUNCE_MS = 900

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const { status: authStatus } = useAuth()
  const enabled = !env.useMocks && authStatus === 'authenticated'
  const [status, setStatus] = useState<WsConnectionStatus>(
    enabled ? 'idle' : 'disabled',
  )
  const [lastEvent, setLastEvent] = useState<WsEnvelope | null>(null)
  const [refreshEpoch, setRefreshEpoch] = useState(0)
  const clientRef = useRef<NdrWebSocketClient | null>(null)
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const telemetryPendingRef = useRef(false)

  const bumpRefresh = useCallback(() => {
    setRefreshEpoch((n) => n + 1)
  }, [])

  const flushTelemetry = useCallback(() => {
    debounceTimerRef.current = null
    if (!telemetryPendingRef.current) return
    telemetryPendingRef.current = false
    bumpRefresh()
  }, [bumpRefresh])

  const scheduleTelemetryRefresh = useCallback(() => {
    telemetryPendingRef.current = true
    if (debounceTimerRef.current != null) return
    debounceTimerRef.current = setTimeout(flushTelemetry, TELEMETRY_DEBOUNCE_MS)
  }, [flushTelemetry])

  const onEvent = useCallback(
    (event: WsEnvelope) => {
      setLastEvent(event)

      if (CRITICAL_TYPES.includes(event.type)) {
        // Incidents must not wait behind telemetry debounce.
        if (debounceTimerRef.current != null) {
          clearTimeout(debounceTimerRef.current)
          debounceTimerRef.current = null
        }
        telemetryPendingRef.current = false
        bumpRefresh()
        return
      }

      if (TELEMETRY_TYPES.includes(event.type)) {
        scheduleTelemetryRefresh()
      }
    },
    [bumpRefresh, scheduleTelemetryRefresh],
  )

  useEffect(() => {
    if (!enabled) {
      if (clientRef.current) {
        clientRef.current.disconnect()
        clientRef.current = null
      }
      setStatus('disabled')
      return
    }

    // Guard against React StrictMode double-mount creating two sockets.
    if (clientRef.current) {
      clientRef.current.disconnect()
      clientRef.current = null
    }

    const client = new NdrWebSocketClient({
      onStatus: setStatus,
      onEvent,
    })
    clientRef.current = client
    client.connect()

    return () => {
      if (debounceTimerRef.current != null) {
        clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
      telemetryPendingRef.current = false
      client.disconnect()
      if (clientRef.current === client) clientRef.current = null
    }
  }, [enabled, onEvent])

  const value = useMemo(
    () => ({ status, lastEvent, refreshEpoch, enabled }),
    [status, lastEvent, refreshEpoch, enabled],
  )

  return (
    <RealtimeContext.Provider value={value}>{children}</RealtimeContext.Provider>
  )
}

export function useRealtime(): RealtimeContextValue {
  return useContext(RealtimeContext)
}
