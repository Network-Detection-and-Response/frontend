import { env } from '@/config/env'
import type { AuthUser, LoginPayload, RegisterPayload } from '@/auth/types'
import { ApiClientError, type ApiErrorBody } from '@/services/types'

type AuthErrorBody = ApiErrorBody & {
  error: ApiErrorBody['error'] & {
    fields?: Record<string, string>
  }
}

export class AuthApiError extends ApiClientError {
  readonly fields: Record<string, string>

  constructor(status: number, code: string, message: string, fields: Record<string, string> = {}) {
    super(status, code, message)
    this.name = 'AuthApiError'
    this.fields = fields
  }
}

async function parseAuthError(response: Response): Promise<AuthApiError> {
  try {
    const body = (await response.json()) as AuthErrorBody
    return new AuthApiError(
      response.status,
      body.error?.code ?? 'HTTP_ERROR',
      body.error?.message ?? response.statusText,
      body.error?.fields ?? {},
    )
  } catch {
    return new AuthApiError(response.status, 'HTTP_ERROR', response.statusText)
  }
}

async function authRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${env.apiBaseUrl}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      Accept: 'application/json',
      ...(init?.body ? { 'Content-Type': 'application/json' } : {}),
      ...init?.headers,
    },
  })

  if (!response.ok) {
    throw await parseAuthError(response)
  }

  if (response.status === 204) {
    return undefined as T
  }

  const payload = (await response.json()) as { data?: T } | T
  if (payload && typeof payload === 'object' && 'data' in payload) {
    return (payload as { data: T }).data
  }
  return payload as T
}

export function fetchMe(): Promise<AuthUser> {
  return authRequest<AuthUser>('/api/v1/auth/me')
}

export function login(payload: LoginPayload): Promise<AuthUser> {
  return authRequest<AuthUser>('/api/v1/auth/login', {
    method: 'POST',
    body: JSON.stringify(payload),
  })
}

export function register(payload: RegisterPayload): Promise<AuthUser> {
  return authRequest<AuthUser>('/api/v1/auth/register', {
    method: 'POST',
    body: JSON.stringify({
      name: payload.name.trim(),
      nickname: payload.nickname.trim(),
      login: payload.login.trim(),
      password: payload.password,
    }),
  })
}

export function logout(): Promise<{ ok: boolean }> {
  return authRequest<{ ok: boolean }>('/api/v1/auth/logout', {
    method: 'POST',
  })
}
