import type { AuthFieldErrors, LoginPayload, RegisterPayload } from '@/auth/types'

const loginPattern = /^[a-zA-Z0-9._-]+$/
const nicknamePattern = /^[\p{L}\p{N}._\-\s]+$/u

export function normalizeLogin(login: string): string {
  return login.trim().toLowerCase()
}

export function validateRegister(input: RegisterPayload): AuthFieldErrors {
  const errors: AuthFieldErrors = {}
  const name = input.name.trim()
  if (!name) errors.name = 'Имя обязательно'
  else if ([...name].length > 80) errors.name = 'Имя должно содержать от 1 до 80 символов'

  const nickname = input.nickname.trim()
  if (!nickname) errors.nickname = 'Никнейм обязателен'
  else if ([...nickname].length < 2 || [...nickname].length > 32) {
    errors.nickname = 'Никнейм должен содержать от 2 до 32 символов'
  } else if (!nicknamePattern.test(nickname)) {
    errors.nickname = 'Никнейм содержит недопустимые символы'
  }

  const login = input.login.trim()
  if (!login) errors.login = 'Логин обязателен'
  else if ([...login].length < 3 || [...login].length > 32) {
    errors.login = 'Логин должен содержать от 3 до 32 символов'
  } else if (!loginPattern.test(login)) {
    errors.login = 'Логин может содержать только латинские буквы, цифры, точку, дефис и подчёркивание'
  }

  // Do not trim password.
  if (!input.password) errors.password = 'Пароль обязателен'
  else if ([...input.password].length < 15) {
    errors.password = 'Пароль должен содержать не менее 15 символов'
  } else if ([...input.password].length > 128) {
    errors.password = 'Пароль должен содержать не более 128 символов'
  }

  return errors
}

export function validateLogin(input: LoginPayload): AuthFieldErrors {
  const errors: AuthFieldErrors = {}
  if (!input.login.trim()) errors.login = 'Логин обязателен'
  if (!input.password) errors.password = 'Пароль обязателен'
  return errors
}

export function hasFieldErrors(errors: AuthFieldErrors): boolean {
  return Object.keys(errors).length > 0
}
