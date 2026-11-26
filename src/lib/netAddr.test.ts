import { describe, expect, it } from 'vitest'
import {
  isIpv4Broadcast,
  isIpv4Multicast,
  isMulticastOrBroadcastIp,
} from '@/lib/netAddr'

describe('netAddr', () => {
  it('detects multicast and broadcast', () => {
    expect(isIpv4Multicast('224.0.0.1')).toBe(true)
    expect(isIpv4Multicast('239.255.255.250')).toBe(true)
    expect(isIpv4Multicast('192.168.1.1')).toBe(false)
    expect(isIpv4Broadcast('255.255.255.255')).toBe(true)
    expect(isIpv4Broadcast('192.168.1.255')).toBe(true)
    expect(isMulticastOrBroadcastIp('10.0.0.5')).toBe(false)
  })
})
