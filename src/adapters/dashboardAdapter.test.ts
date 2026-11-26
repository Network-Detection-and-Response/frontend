import { describe, expect, it } from 'vitest'
import {
  adaptDashboardOverview,
  adaptProtocols,
  adaptSensors,
  adaptTcpFlags,
  adaptTimeseries,
} from '@/adapters/dashboardAdapter'
import type {
  BackendStatsOverview,
  BackendTimeseries,
  BackendTopology,
} from '@/services/apiTypes'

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
  tcp_flags: { syn: 10, ack: 40, rst: 2 },
  sensors: [
    {
      sensor_id: 'core_switch_mirror',
      last_batch_at: '2026-11-25T19:40:00Z',
      flows_last_5m: 12,
      activity: 'active',
    },
  ],
}

const timeseries: BackendTimeseries = {
  period: '1h',
  bucket: '1m',
  timezone: 'UTC',
  from: '2026-11-25T18:41:00Z',
  to: '2026-11-25T19:40:00Z',
  points: [
    { t: '2026-11-25T18:41:00Z', flows: 0, packets: 0, bytes: 0 },
    { t: '2026-11-25T19:00:00Z', flows: 3, packets: 30, bytes: 300 },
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
  it('maps timeseries, tcp_flags and sensors without inventing pps', () => {
    const overview = adaptDashboardOverview({
      stats,
      timeseries,
      topology,
      incidents: [],
      incidentsTotal: 0,
    })

    expect(overview.kpis).toHaveLength(4)
    expect(overview.traffic).toHaveLength(2)
    expect(overview.traffic?.[1]?.flows).toBe(3)
    expect(overview.tcpFlags?.map((f) => f.name)).toEqual(['SYN', 'ACK', 'RST'])
    expect(overview.tcpFlags?.[0]?.count).toBe(10)
    expect(overview.sensors?.[0]?.activity).toBe('active')
    expect(overview.sensorsOnlineLabel).toContain('active')
    expect(overview.unavailable.trafficSeries).toBe(false)
    expect(overview.unavailable.tcpFlags).toBe(false)
    expect(overview.unavailable.sensorFleet).toBe(false)
    expect(overview.unavailable.recentFlows).toBe(true)
    expect(overview.recentFlows).toEqual([])
    expect(overview.agent).toBeNull()
    expect(overview.trafficMeta.outboundPps).toContain('pps')
    expect(overview.incidentTotals.all).toBe(0)
  })

  it('maps recent flows when GET /flows succeeded', () => {
    const overview = adaptDashboardOverview({
      stats,
      timeseries,
      topology,
      incidents: [],
      incidentsTotal: 0,
      recentFlowsAvailable: true,
      recentFlowsTotal: 1,
      recentFlows: [
        {
          id: '11111111-1111-1111-1111-111111111111',
          sensor_id: 'core_switch_mirror',
          observed_at: '2026-11-26T12:00:00Z',
          src_ip: '10.0.0.1',
          dst_ip: '10.0.0.2',
          src_port: 443,
          dst_port: 52000,
          protocol: 'TCP',
          total_packets: 4,
          total_bytes: 320,
        },
      ],
    })
    expect(overview.unavailable.recentFlows).toBe(false)
    expect(overview.recentFlows).toHaveLength(1)
    expect(overview.recentFlows[0]?.srcIp).toBe('10.0.0.1')
    expect(overview.recentFlows[0]?.protocol).toBe('TCP')
    expect(overview.recentFlowsTotal).toBe(1)
  })

  it('keeps honest unavailable flags when additive fields absent', () => {
    const bare: BackendStatsOverview = {
      ...stats,
      tcp_flags: undefined,
      sensors: undefined,
    }
    const overview = adaptDashboardOverview({
      stats: bare,
      topology,
      incidents: [],
      incidentsTotal: 0,
    })
    expect(overview.traffic).toBeNull()
    expect(overview.tcpFlags).toBeNull()
    expect(overview.sensors).toBeNull()
    expect(overview.unavailable.trafficSeries).toBe(true)
    expect(overview.unavailable.sensorFleet).toBe(true)
  })

  it('computes protocol shares from flows', () => {
    const shares = adaptProtocols(stats)
    expect(shares).toHaveLength(2)
    const sum = shares.reduce((acc, s) => acc + s.percent, 0)
    expect(sum).toBeGreaterThan(99)
    expect(sum).toBeLessThanOrEqual(100.1)
  })

  it('adapts tcp flags and sensors helpers', () => {
    expect(adaptTcpFlags(stats.tcp_flags)?.[2]?.name).toBe('RST')
    expect(adaptSensors(stats.sensors)?.[0]?.flowsLast5m).toBe(12)
    // 2026-11-25T18:41:00Z → 21:41 Europe/Moscow
    expect(adaptTimeseries(timeseries)?.[0]?.time).toBe('21:41')
  })
})
