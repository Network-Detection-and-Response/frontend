import { describe, expect, it } from 'vitest'
import { adaptDashboardOverview, adaptProtocols } from '@/adapters/dashboardAdapter'
import type { BackendStatsOverview, BackendTopology } from '@/services/apiTypes'

const stats: BackendStatsOverview = {
  period: '24h',
  flows_total: 243,
  bytes_total: 3_778_884,
  packets_total: 12_069,
  incidents_total: 0,
  incidents_by_severity: { CRITICAL: 0, HIGH: 0, LOW: 0, MEDIUM: 0 },
  protocols: [
    { protocol: 'UDP', flows: 225, bytes: 135_196, packets: 1638 },
    { protocol: 'TCP', flows: 18, bytes: 3_643_688, packets: 10_431 },
  ],
}

const topology: BackendTopology = {
  nodes: [
    {
      id: 'mac:AA',
      label: '10.0.0.1',
      ip: '10.0.0.1',
      mac: 'aa:aa:aa:aa:aa:aa',
      device_type: 'unknown',
      is_compromised: false,
      last_seen: '2026-11-24T15:00:00Z',
    },
  ],
  edges: [],
}

describe('dashboardAdapter', () => {
  it('builds KPIs from stats/overview without inventing traffic series', () => {
    const overview = adaptDashboardOverview({
      stats,
      topology,
      incidents: [],
      incidentsTotal: 0,
    })

    expect(overview.kpis).toHaveLength(4)
    expect(overview.traffic).toBeNull()
    expect(overview.tcpFlags).toBeNull()
    expect(overview.sensors).toBeNull()
    expect(overview.agent).toBeNull()
    expect(overview.unavailable.trafficSeries).toBe(true)
    expect(overview.unavailable.sensorFleet).toBe(true)
    expect(overview.incidentTotals.all).toBe(0)
    expect(overview.protocols[0]?.name).toBe('UDP')
  })

  it('computes protocol shares from flows', () => {
    const shares = adaptProtocols(stats)
    expect(shares).toHaveLength(2)
    const sum = shares.reduce((acc, s) => acc + s.percent, 0)
    expect(sum).toBeGreaterThan(99)
    expect(sum).toBeLessThanOrEqual(100.1)
  })
})
