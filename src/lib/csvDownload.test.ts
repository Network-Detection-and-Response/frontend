import { describe, expect, it } from 'vitest'
import {
  defaultExportFilename,
  filenameFromContentDisposition,
} from '@/lib/csvDownload'

describe('csvDownload helpers', () => {
  it('builds dated filename', () => {
    const name = defaultExportFilename('incidents', new Date(Date.UTC(2026, 3, 4)))
    expect(name).toBe('incidents_2026-04-04.csv')
  })

  it('parses Content-Disposition filename', () => {
    expect(
      filenameFromContentDisposition(
        'attachment; filename="incidents_2026-04-04.csv"',
        'fallback.csv',
      ),
    ).toBe('incidents_2026-04-04.csv')
  })

  it('falls back when header missing', () => {
    expect(filenameFromContentDisposition(null, 'fallback.csv')).toBe('fallback.csv')
  })
})
