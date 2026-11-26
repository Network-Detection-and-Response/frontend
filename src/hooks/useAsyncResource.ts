import { useCallback, useEffect, useRef, useState } from 'react'
import type { DataResult, DataSource } from '@/services/types'

type AsyncState<T> = {
  data: T | null
  source: DataSource | null
  loading: boolean
  error: string | null
  reload: () => void
}

type Options = {
  /** Extra dependency that triggers refetch (e.g. WebSocket refreshEpoch). */
  refreshKey?: number
  /** Skip automatic load while true. */
  enabled?: boolean
}

/**
 * Loads a resource and coalesces overlapping requests:
 * only the latest generation applies results; in-flight older calls are ignored.
 */
export function useAsyncResource<T>(
  loader: () => Promise<DataResult<T>>,
  options: Options = {},
): AsyncState<T> {
  const { refreshKey = 0, enabled = true } = options
  const [data, setData] = useState<T | null>(null)
  const [source, setSource] = useState<DataSource | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)
  const generationRef = useRef(0)
  const inFlightRef = useRef(false)
  const queuedRef = useRef(false)

  const reload = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }

    let cancelled = false
    const run = async () => {
      if (inFlightRef.current) {
        queuedRef.current = true
        return
      }
      inFlightRef.current = true
      const generation = ++generationRef.current
      setLoading(true)
      setError(null)

      try {
        const result = await loader()
        if (cancelled || generation !== generationRef.current) return
        setData(result.data)
        setSource(result.source)
      } catch (err: unknown) {
        if (cancelled || generation !== generationRef.current) return
        // Never fall back to mocks on API failure — surface the error.
        setError(err instanceof Error ? err.message : 'Не удалось загрузить данные')
        setData(null)
        setSource(null)
      } finally {
        inFlightRef.current = false
        if (!cancelled && generation === generationRef.current) {
          setLoading(false)
        }
        if (!cancelled && queuedRef.current) {
          queuedRef.current = false
          setTick((value) => value + 1)
        }
      }
    }

    void run()

    return () => {
      cancelled = true
    }
  }, [loader, tick, refreshKey, enabled])

  return {
    data,
    source,
    loading,
    error,
    reload,
  }
}
