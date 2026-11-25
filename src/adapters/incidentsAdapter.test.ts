import { describe, expect, it } from 'vitest'
import { adaptIncident, adaptIncidentsPage } from '@/adapters/incidentsAdapter'
import type { BackendIncident, BackendIncidentsPage } from '@/services/apiTypes'

const sample: BackendIncident = {
  incident_id: 'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  created_at: '2026-11-24T12:00:00Z',
  flow_id: null,
  src_ip: '192.168.1.10',
  src_mac: 'aa:bb:cc:dd:ee:ff',
  dst_ip: '10.0.0.5',
  dst_mac: null,
  attack_class: 'PortScan',
  severity: 'HIGH',
  status: 'OPEN',
  ml_confidence: 0.91,
  agent_verdict: 'Suspicious port sweep',
  recommended_action: 'Review source host',
}

describe('incidentsAdapter', () => {
  it('maps snake_case DTO to UI Incident', () => {
    const ui = adaptIncident(sample, Date.parse('2026-11-24T12:05:00Z'))
    expect(ui.id).toBe(sample.incident_id)
    expect(ui.srcIp).toBe('192.168.1.10')
    expect(ui.srcMac).toBe('aa:bb:cc:dd:ee:ff')
    expect(ui.dstIp).toBe('10.0.0.5')
    expect(ui.attackClass).toBe('PortScan')
    expect(ui.severity).toBe('HIGH')
    expect(ui.status).toBe('OPEN')
    expect(ui.mlConfidence).toBe(0.91)
    expect(ui.relativeTime).toBe('5 мин назад')
  })

  it('adapts paginated page envelope', () => {
    const page: BackendIncidentsPage = {
      items: [sample],
      page: 1,
      page_size: 20,
      total: 1,
    }
    const adapted = adaptIncidentsPage(page)
    expect(adapted.incidents).toHaveLength(1)
    expect(adapted.total).toBe(1)
    expect(adapted.page).toBe(1)
    expect(adapted.pageSize).toBe(20)
    expect(adapted.summary.total).toBe(1)
    expect(adapted.summary.high).toBe(1)
    expect(adapted.summary.open).toBe(1)
  })

  it('handles empty incidents page', () => {
    const adapted = adaptIncidentsPage({
      items: [],
      page: 1,
      page_size: 20,
      total: 0,
    })
    expect(adapted.incidents).toEqual([])
    expect(adapted.summary.total).toBe(0)
    expect(adapted.summary.critical).toBe(0)
  })
})
