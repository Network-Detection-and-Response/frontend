import { describe, expect, it } from 'vitest'
import { buildWsStreamUrl } from '@/services/wsUrl'

describe('buildWsStreamUrl', () => {
  it('converts http API base to ws stream path', () => {
    expect(buildWsStreamUrl('http://localhost:8080')).toBe('ws://localhost:8080/ws/stream')
  })

  it('converts https API base to wss', () => {
    expect(buildWsStreamUrl('https://ndr.example:8443/')).toBe(
      'wss://ndr.example:8443/ws/stream',
    )
  })

  it('uses relative ws path for same-origin empty base without window', () => {
    expect(buildWsStreamUrl('')).toBe('/ws/stream')
  })
})

