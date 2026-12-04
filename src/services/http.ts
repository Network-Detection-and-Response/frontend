import { notifyAuthExpired } from '@/auth/sessionEvents'
import { env } from '@/config/env'
import { ApiClientError, type ApiErrorBody } from '@/services/types'

async function parseError(response: Response): Promise<ApiClientError> {
  try {
    const body = (await response.json()) as ApiErrorBody
    return new ApiClientError(
      response.status,
      body.error?.code ?? 'HTTP_ERROR',
      body.error?.message ?? response.statusText,
    )
  } catch {
    return new ApiClientError(response.status, 'HTTP_ERROR', response.statusText)
  }
}

function handleAuthFailure(response: Response): void {
  if (response.status === 401) {
    notifyAuthExpired()
  }
}

/**
 * Cookie session + browser Origin header satisfy Backend ProtectStateChange CSRF
 * for same-site and allow-listed cross-origin SPA calls (no custom CSRF token).
 */
async function apiFetch(path: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers)
  if (!headers.has('Accept')) {
    headers.set('Accept', 'application/json')
  }
  if (init.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json')
  }

  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers,
  })

  if (!response.ok) {
    handleAuthFailure(response)
  }
  return response
}

export async function apiGet<T>(path: string): Promise<T> {
  const response = await apiFetch(path, { method: 'GET' })
  if (!response.ok) {
    throw await parseError(response)
  }

  const payload = (await response.json()) as { data?: T } | T
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

export async function apiPatch<T>(path: string, body: unknown): Promise<T> {
  const response = await apiFetch(path, {
    method: 'PATCH',
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    throw await parseError(response)
  }

  const payload = (await response.json()) as { data?: T } | T
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

export async function apiPut<T>(path: string, body: unknown): Promise<T> {
  const response = await apiFetch(path, {
    method: 'PUT',
    body: JSON.stringify(body),
  })
  if (!response.ok) {
    throw await parseError(response)
  }

  const payload = (await response.json()) as { data?: T } | T
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

export async function apiPost<T>(path: string, body?: unknown): Promise<T> {
  const response = await apiFetch(path, {
    method: 'POST',
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (!response.ok) {
    throw await parseError(response)
  }

  const payload = (await response.json()) as { data?: T } | T
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

export async function apiDelete<T>(path: string): Promise<T> {
  const response = await apiFetch(path, { method: 'DELETE' })
  if (!response.ok) {
    throw await parseError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  if (!text) {
    return undefined as T
  }
  const payload = JSON.parse(text) as { data?: T } | T
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

export function mockDelay(ms = 120): Promise<void> {
  return new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })
}
