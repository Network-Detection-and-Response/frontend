import { useCallback, useEffect, useState } from 'react'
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

  const reload = useCallback(() => setTick((value) => value + 1), [])

  useEffect(() => {
    if (!enabled) {
      setLoading(false)
      return
    }

    let cancelled = false
    setLoading(true)
    setError(null)

    void loader()
      .then((result) => {
        if (cancelled) return
        setData(result.data)
        setSource(result.source)
      })
      .catch((err: unknown) => {
        if (cancelled) return
        // Never fall back to mocks on API failure — surface the error.
        setError(err instanceof Error ? err.message : 'Не удалось загрузить данные')
        setData(null)
        setSource(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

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
