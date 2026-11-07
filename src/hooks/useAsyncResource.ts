import { useEffect, useState } from 'react'
import type { DataResult, DataSource } from '@/services/types'

type AsyncState<T> = {
  data: T | null
  source: DataSource | null
  loading: boolean
  error: string | null
  reload: () => void
}

export function useAsyncResource<T>(
  loader: () => Promise<DataResult<T>>,
): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [source, setSource] = useState<DataSource | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [tick, setTick] = useState(0)

  useEffect(() => {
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
  }, [loader, tick])

  return {
    data,
    source,
    loading,
    error,
    reload: () => setTick((value) => value + 1),
  }
}
