import { describe, expect, it } from 'vitest'
import { hasFieldErrors, normalizeLogin, validateLogin, validateRegister } from '@/auth/validation'

describe('auth validation', () => {
  it('accepts a valid registration payload', () => {
    const errors = validateRegister({
      name: '  Alice  ',
      nickname: 'Ali',
      login: 'alice_1',
      password: 'password-15chars',
    })
    expect(hasFieldErrors(errors)).toBe(false)
  })

  it('requires all registration fields', () => {
    const errors = validateRegister({ name: '', nickname: '', login: '', password: '' })
    expect(errors.name).toBeTruthy()
    expect(errors.nickname).toBeTruthy()
    expect(errors.login).toBeTruthy()
    expect(errors.password).toBeTruthy()
  })

  it('rejects short passwords without complexity rules', () => {
    const errors = validateRegister({
      name: 'A',
      nickname: 'Al',
      login: 'alice',
      password: 'short-password',
    })
    expect(errors.password).toMatch(/15/)
  })

  it('validates login form', () => {
    expect(hasFieldErrors(validateLogin({ login: '', password: '' }))).toBe(true)
    expect(hasFieldErrors(validateLogin({ login: 'a', password: 'x' }))).toBe(false)
  })

  it('normalizes login', () => {
    expect(normalizeLogin('  AbC  ')).toBe('abc')
  })
})
