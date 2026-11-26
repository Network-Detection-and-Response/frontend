import { useState, type FormEvent } from 'react'
import { Link, Navigate, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '@/auth/AuthContext'
import {
  clearContinueIntent,
  loadContinueIntent,
  parseContinueIntent,
  pathForIntent,
  saveContinueIntent,
} from '@/auth/continueIntent'
import { hasFieldErrors, validateRegister } from '@/auth/validation'
import type { AuthFieldErrors } from '@/auth/types'
import { AuthShell } from '@/components/auth/AuthShell'
import { FormField } from '@/components/auth/FormField'
import { ActionButton, LoadingBlock } from '@/components/ui'
import { AuthApiError } from '@/services/authService'

export function RegisterPage() {
  const { status, register } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [name, setName] = useState('')
  const [nickname, setNickname] = useState('')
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
    const payload = { name, nickname, login: loginValue, password }
    const fieldErrors = validateRegister(payload)
    if (hasFieldErrors(fieldErrors)) {
      setErrors(fieldErrors)
      return
    }
    setSubmitting(true)
    setErrors({})
    try {
      const continueParam = parseContinueIntent(params.get('continue'))
      if (continueParam) saveContinueIntent(continueParam)
      await register(payload)
      const intent = continueParam ?? loadContinueIntent()
      clearContinueIntent()
      navigate(pathForIntent(intent ?? 'dashboard'), { replace: true })
    } catch (err) {
      if (err instanceof AuthApiError) {
        setErrors({
          ...err.fields,
          form: err.fields.login || err.fields.password || err.message,
        })
      } else {
        setErrors({ form: 'Не удалось создать аккаунт' })
      }
    } finally {
      setSubmitting(false)
    }
  }

  const loginTo =
    parseContinueIntent(params.get('continue')) === 'telegram'
      ? '/login?continue=telegram'
      : '/login'

  return (
    <AuthShell title="Создание аккаунта" subtitle="После регистрации вы будете сразу авторизованы">
      <form className="space-y-4" onSubmit={onSubmit} noValidate>
        <FormField
          label="Имя"
          name="name"
          autoComplete="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          error={errors.name}
        />
        <FormField
          label="Никнейм"
          name="nickname"
          autoComplete="nickname"
          value={nickname}
          onChange={(e) => setNickname(e.target.value)}
          error={errors.nickname}
        />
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
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={errors.password}
        />
        {errors.form ? <p className="text-sm text-alert-crit">{errors.form}</p> : null}
        <ActionButton type="submit" tone="primary" fullWidth disabled={submitting}>
          {submitting ? 'Создание…' : 'Зарегистрироваться'}
        </ActionButton>
      </form>
      <p className="mt-5 text-center text-sm text-text-muted">
        Уже есть аккаунт?{' '}
        <Link to={loginTo} className="text-primary-bright hover:underline">
          Войти
        </Link>
      </p>
    </AuthShell>
  )
}
