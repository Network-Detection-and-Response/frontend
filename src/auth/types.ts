export type AuthUser = {
  id: string
  name: string
  nickname: string
  login: string
  created_at: string
}

export type AuthStatus = 'loading' | 'authenticated' | 'unauthenticated'

export type AuthFieldErrors = Partial<
  Record<'name' | 'nickname' | 'login' | 'password' | 'form', string>
>

export type RegisterPayload = {
  name: string
  nickname: string
  login: string
  password: string
}

export type LoginPayload = {
  login: string
  password: string
}
