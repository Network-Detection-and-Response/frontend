function readBool(value: string | undefined, fallback: boolean): boolean {
  if (value === undefined || value.trim() === '') return fallback
  return value.trim().toLowerCase() !== 'false'
}

export const env = {
  // Prefer localhost: on some Windows hosts 127.0.0.1:8080 is occupied by another httpd.
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080').replace(
    /\/$/,
    '',
  ),
  // Default false for real API; set VITE_USE_MOCKS=true only for demo without Backend.
  useMocks: readBool(import.meta.env.VITE_USE_MOCKS, false),
} as const
