function readBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') return fallback
  return value.trim().toLowerCase() !== 'false'
}

export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8080').replace(
    /\/$/,
    '',
  ),
  useMocks: readBool(import.meta.env.VITE_USE_MOCKS, true),
} as const
