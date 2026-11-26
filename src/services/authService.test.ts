import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthApiError, fetchMe, login, logout, register } from '@/services/authService'

describe('authService', () => {
  beforeEach(() => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = String(input)
        const credentials = init?.credentials
        expect(credentials).toBe('include')

        if (url.endsWith('/api/v1/auth/me') && (!init?.method || init.method === 'GET')) {
          return new Response(JSON.stringify({ data: null }), { status: 401 })
        }
        if (url.endsWith('/api/v1/auth/login')) {
          const body = JSON.parse(String(init?.body)) as { login: string; password: string }
          if (body.login === 'alice' && body.password === 'password-15chars') {
            return new Response(
              JSON.stringify({
                data: {
                  id: '1',
                  name: 'Alice',
                  nickname: 'Ali',
                  login: 'alice',
                  created_at: '2026-01-01T00:00:00Z',
                },
              }),
              { status: 200, headers: { 'Content-Type': 'application/json' } },
            )
          }
          return new Response(
            JSON.stringify({ error: { code: 'UNAUTHORIZED', message: 'Неверный логин или пароль' } }),
            { status: 401, headers: { 'Content-Type': 'application/json' } },
          )
        }
        if (url.endsWith('/api/v1/auth/register')) {
          return new Response(
            JSON.stringify({
              data: {
                id: '2',
                name: 'Bob',
                nickname: 'Bobby',
                login: 'bob',
                created_at: '2026-01-02T00:00:00Z',
              },
            }),
            { status: 201, headers: { 'Content-Type': 'application/json' } },
          )
        }
        if (url.endsWith('/api/v1/auth/logout')) {
          return new Response(JSON.stringify({ data: { ok: true } }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        }
        return new Response('not found', { status: 404 })
      }),
    )
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('login success', async () => {
    const user = await login({ login: 'alice', password: 'password-15chars' })
    expect(user.login).toBe('alice')
  })

  it('login wrong credentials', async () => {
    await expect(login({ login: 'alice', password: 'nope-nope-nope-xx' })).rejects.toBeInstanceOf(
      AuthApiError,
    )
  })

  it('register success', async () => {
    const user = await register({
      name: 'Bob',
      nickname: 'Bobby',
      login: 'bob',
      password: 'password-15chars',
    })
    expect(user.login).toBe('bob')
  })

  it('me unauthorized', async () => {
    await expect(fetchMe()).rejects.toMatchObject({ status: 401 })
  })

  it('logout', async () => {
    await expect(logout()).resolves.toEqual({ ok: true })
  })
})
