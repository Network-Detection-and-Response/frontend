/** Trigger a browser download from a Blob without navigating away. */
export function triggerBlobDownload(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob)
  const anchor = document.createElement('a')
  anchor.href = url
  anchor.download = filename
  anchor.rel = 'noopener'
  document.body.appendChild(anchor)
  anchor.click()
  anchor.remove()
  URL.revokeObjectURL(url)
}

/** Prefer filename from Content-Disposition; fall back to a typed dated name. */
export function filenameFromContentDisposition(
  header: string | null,
  fallback: string,
): string {
  if (!header) return fallback
  const utfMatch = /filename\*=UTF-8''([^;]+)/i.exec(header)
  if (utfMatch?.[1]) {
    try {
      return decodeURIComponent(utfMatch[1].trim())
    } catch {
      /* ignore */
    }
  }
  const plainMatch = /filename="?([^";]+)"?/i.exec(header)
  if (plainMatch?.[1]) return plainMatch[1].trim()
  return fallback
}

export function defaultExportFilename(dataType: string, now = new Date()): string {
  const yyyy = now.getUTCFullYear()
  const mm = String(now.getUTCMonth() + 1).padStart(2, '0')
  const dd = String(now.getUTCDate()).padStart(2, '0')
  return `${dataType}_${yyyy}-${mm}-${dd}.csv`
}
