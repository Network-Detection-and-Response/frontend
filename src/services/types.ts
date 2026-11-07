export type DataSource = 'mock' | 'api'

export type DataResult<T> = {
  data: T
  source: DataSource
}

export type ApiErrorBody = {
  error: {
    code: string
    message: string
  }
}

export class ApiClientError extends Error {
  readonly status: number
  readonly code: string

  constructor(status: number, code: string, message: string) {
    super(message)
    this.name = 'ApiClientError'
    this.status = status
    this.code = code
  }
}
