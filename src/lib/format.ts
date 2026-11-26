const ru = 'ru-RU'

export function formatCount(value: number): string {
  return Math.round(value).toLocaleString(ru)
}

export function formatBytes(value: number): string {
  if (!Number.isFinite(value) || value < 0) return '0 Б'
  const units = ['Б', 'КБ', 'МБ', 'ГБ', 'ТБ']
  let n = value
  let i = 0
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024
    i += 1
  }
  const digits = i === 0 ? 0 : n >= 100 ? 0 : n >= 10 ? 1 : 2
  return `${n.toLocaleString(ru, { maximumFractionDigits: digits })} ${units[i]}`
}

export function formatCompact(value: number): string {
  if (!Number.isFinite(value)) return '0'
  const abs = Math.abs(value)
  if (abs < 1000) return formatCount(value)
  if (abs < 1_000_000) return `${(value / 1000).toFixed(abs >= 10_000 ? 0 : 1)}K`
  if (abs < 1_000_000_000) return `${(value / 1_000_000).toFixed(abs >= 10_000_000 ? 0 : 2)}M`
  return `${(value / 1_000_000_000).toFixed(2)}B`
}

export function relativeTimeFromIso(iso: string, now = Date.now()): string {
  const ts = Date.parse(iso)
  if (Number.isNaN(ts)) return iso
  const deltaSec = Math.max(0, Math.round((now - ts) / 1000))
  if (deltaSec < 60) return `${deltaSec} с назад`
  const deltaMin = Math.round(deltaSec / 60)
  if (deltaMin < 60) return `${deltaMin} мин назад`
  const deltaHr = Math.round(deltaMin / 60)
  if (deltaHr < 48) return `${deltaHr} ч назад`
  const deltaDay = Math.round(deltaHr / 24)
  return `${deltaDay} дн назад`
}

export function shortId(id: string, keep = 8): string {
  if (id.length <= keep + 4) return id
  return `${id.slice(0, keep)}…`
}

export function formatDateTime(iso: string): string {
  const ts = Date.parse(iso)
  if (Number.isNaN(ts)) return iso
  return new Date(ts).toLocaleString(ru, {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  })
}
