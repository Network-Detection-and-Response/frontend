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
import { env } from '@/config/env'
import type { WsEnvelope, WsEventType } from '@/services/apiTypes'
import {
  NdrWebSocketClient,
  type WsConnectionStatus,
} from '@/services/wsClient'

type RealtimeContextValue = {
  status: WsConnectionStatus
  lastEvent: WsEnvelope | null
  /** Increments on data events that should refresh REST views. */
  refreshEpoch: number
  enabled: boolean
}

const RealtimeContext = createContext<RealtimeContextValue>({
  status: 'idle',
  lastEvent: null,
  refreshEpoch: 0,
  enabled: false,
})

const REFRESH_TYPES: WsEventType[] = [
  'FLOW_STATS',
  'TOPOLOGY_UPDATED',
  'INCIDENT_ALERT',
]

export function RealtimeProvider({ children }: { children: ReactNode }) {
  const enabled = !env.useMocks
  const [status, setStatus] = useState<WsConnectionStatus>(
    enabled ? 'idle' : 'disabled',
  )
  const [lastEvent, setLastEvent] = useState<WsEnvelope | null>(null)
  const [refreshEpoch, setRefreshEpoch] = useState(0)
  const clientRef = useRef<NdrWebSocketClient | null>(null)

  const onEvent = useCallback((event: WsEnvelope) => {
    setLastEvent(event)
    if (REFRESH_TYPES.includes(event.type)) {
      setRefreshEpoch((n) => n + 1)
    }
  }, [])

  useEffect(() => {
    if (!enabled) {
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
