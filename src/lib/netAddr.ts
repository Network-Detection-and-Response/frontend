/** UI-only helpers — do not mutate Backend topology payloads. */

export function isIpv4Multicast(ip: string): boolean {
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(ip.trim())
  if (!m) return false
  const a = Number(m[1])
  return a >= 224 && a <= 239
}

export function isIpv4Broadcast(ip: string): boolean {
  const trimmed = ip.trim()
  if (trimmed === '255.255.255.255') return true
  const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(trimmed)
  if (!m) return false
  return Number(m[4]) === 255
}

export function isMulticastOrBroadcastIp(ip: string): boolean {
  return isIpv4Multicast(ip) || isIpv4Broadcast(ip)
}
