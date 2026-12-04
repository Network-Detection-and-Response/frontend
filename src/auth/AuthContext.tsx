import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { AUTH_EXPIRED_EVENT } from '@/auth/sessionEvents'
import type { AuthStatus, AuthUser, LoginPayload, RegisterPayload } from '@/auth/types'
import * as authApi from '@/services/authService'
import { ApiClientError } from '@/services/types'

type AuthContextValue = {
  status: AuthStatus
  user: AuthUser | null
  refresh: () => Promise<void>
  login: (payload: LoginPayload) => Promise<AuthUser>
  register: (payload: RegisterPayload) => Promise<AuthUser>
  logout: () => Promise<void>
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>('loading')
  const [user, setUser] = useState<AuthUser | null>(null)

  const refresh = useCallback(async () => {
    try {
      const me = await authApi.fetchMe()
      setUser(me)
      setStatus('authenticated')
    } catch (err) {
      setUser(null)
      if (err instanceof ApiClientError && err.status === 401) {
        setStatus('unauthenticated')
        return
      }
      // Network / backend unavailable: treat as unauthenticated without crashing the app.
      setStatus('unauthenticated')
    }
  }, [])

  useEffect(() => {
    void refresh()
  }, [refresh])

  useEffect(() => {
    const onExpired = () => {
      setUser(null)
      setStatus((prev) => (prev === 'loading' ? prev : 'unauthenticated'))
    }
    window.addEventListener(AUTH_EXPIRED_EVENT, onExpired)
    return () => window.removeEventListener(AUTH_EXPIRED_EVENT, onExpired)
  }, [])

  const login = useCallback(async (payload: LoginPayload) => {
    const me = await authApi.login(payload)
    setUser(me)
    setStatus('authenticated')
    return me
  }, [])

  const register = useCallback(async (payload: RegisterPayload) => {
    const me = await authApi.register(payload)
    setUser(me)
    setStatus('authenticated')
    return me
  }, [])

  const logout = useCallback(async () => {
    try {
      await authApi.logout()
    } finally {
      setUser(null)
      setStatus('unauthenticated')
    }
  }, [])

  const value = useMemo(
    () => ({ status, user, refresh, login, register, logout }),
    [status, user, refresh, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used within AuthProvider')
  }
  return ctx
}
