import { useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import {
  clearContinueIntent,
  loadContinueIntent,
  parseContinueIntent,
  pathForIntent,
  saveContinueIntent,
} from '@/auth/continueIntent'
import { hasFieldErrors, validateLogin } from '@/auth/validation'
import { AuthShell } from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { ActionButton, LoadingBlock } from '@/components/ui'
import { AuthApiError } from '@/services/authService'
import type { AuthFieldErrors } from '@/auth/types'

export function LoginPage() {
  const { status, login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [params] = useSearchParams()
  const [loginValue, setLoginValue] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState<AuthFieldErrors>({})
  const [submitting, setSubmitting] = useState(false)

  if (status === 'loading') {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas">
        <LoadingBlock label="Проверка сессии…" className="min-h-[40vh] w-full max-w-md" />
      </div>
    )
  }

  if (status === 'authenticated') {
    const intent = parseContinueIntent(params.get('continue')) ?? loadContinueIntent()
    return <Navigate to={pathForIntent(intent ?? 'dashboard')} replace />
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault()
    const payload = { login: loginValue, password }
    const fieldErrors = validateLogin(payload)
    if (hasFieldErrors(fieldErrors)) {
      setErrors(fieldErrors)
      return
    }
    setSubmitting(true)
    setErrors({})
    try {
      const continueParam = parseContinueIntent(params.get('continue'))
      if (continueParam) saveContinueIntent(continueParam)
      await login(payload)
      const intent = continueParam ?? loadContinueIntent()
      clearContinueIntent()
      const from = (location.state as { from?: string } | null)?.from
      if (intent) {
        navigate(pathForIntent(intent), { replace: true })
      } else if (from && from.startsWith('/') && !from.startsWith('//')) {
        navigate(from, { replace: true })
      } else {
        navigate('/dashboard', { replace: true })
      }
    } catch (err) {
      if (err instanceof AuthApiError) {
        setErrors({
          ...err.fields,
          form: err.message || 'Неверный логин или пароль',
        })
      } else {
        setErrors({ form: 'Не удалось выполнить вход' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const registerTo =
    parseContinueIntent(params.get('continue')) === 'telegram'
      ? '/register?continue=telegram'
      : '/register'

  return (
    <AuthShell title="Вход в систему" subtitle="Используйте логин и пароль аккаунта NDR">
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <FormField
          label="Логин"
          name="login"
          autoComplete="username"
          value={loginValue}
          onChange={(e) => setLoginValue(e.target.value)}
          error={errors.login}
        />
        <FormField
          label="Пароль"
          name="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        {errors.form ? <p className="text-sm text-alert-crit">{errors.form}</p> : null}
        <ActionButton type="submit" tone="primary" fullWidth disabled={submitting}>
          {submitting ? 'Вход…' : 'Войти'}
        </ActionButton>
      </form>
      <p className="mt-5 text-center text-sm text-text-muted">
        Нет аккаунта?{' '}
        <Link to={registerTo} className="text-primary-bright hover:underline">
          Зарегистрироваться
        </Link>
      </p>
    </AuthShell>
  )
}
