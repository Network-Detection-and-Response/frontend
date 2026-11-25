/**
 * Smoke checks against a live Backend (no mocks).
 * Usage: node scripts/verify-api.mjs [http://localhost:8080]
 */
const base = (process.argv[2] || 'http://localhost:8080').replace(/\/$/, '')

async function get(path) {
  const res = await fetch(`${base}${path}`)
  const body = await res.json()
  if (!res.ok) throw new Error(`${path} -> ${res.status} ${JSON.stringify(body)}`)
  return body.data ?? body
}

function assert(cond, msg) {
  if (!cond) throw new Error(msg)
}

const results = []

async function check(name, fn) {
  try {
    await fn()
    results.push({ name, status: 'PASS' })
    console.log(`PASS  ${name}`)
  } catch (err) {
    results.push({ name, status: 'FAIL', error: String(err) })
    console.error(`FAIL  ${name}: ${err}`)
  }
}

await check('stats/overview real fields', async () => {
  const data = await get('/api/v1/stats/overview?period=24h')
  assert(typeof data.flows_total === 'number', 'flows_total')
  assert(typeof data.bytes_total === 'number', 'bytes_total')
  assert(Array.isArray(data.protocols), 'protocols')
  assert(!('kpis' in data), 'must not look like mock dashboard')
})

await check('incidents empty page shape', async () => {
  const data = await get('/api/v1/incidents?page=1&page_size=5')
  assert(Array.isArray(data.items), 'items')
  assert(typeof data.total === 'number', 'total')
  assert(typeof data.page === 'number', 'page')
  assert(typeof data.page_size === 'number', 'page_size')
})

await check('topology nodes/edges', async () => {
  const data = await get('/api/v1/topology')
  assert(Array.isArray(data.nodes), 'nodes')
  assert(Array.isArray(data.edges), 'edges')
  if (data.nodes[0]) {
    assert('device_type' in data.nodes[0], 'device_type')
    assert(!('position' in data.nodes[0]), 'no Backend position')
  }
})

await check('dashboard route absent', async () => {
  const res = await fetch(`${base}/api/v1/dashboard`)
  assert(res.status === 404, `expected 404, got ${res.status}`)
})

await check('websocket connect', async () => {
  const wsUrl = base.replace(/^http/, 'ws') + '/ws/stream'
  await new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl)
    const timer = setTimeout(() => {
      ws.close()
      reject(new Error('WS timeout'))
    }, 5000)
    ws.addEventListener('open', () => {
      clearTimeout(timer)
      ws.close()
      resolve()
    })
    ws.addEventListener('error', () => {
      clearTimeout(timer)
      reject(new Error('WS error'))
    })
  })
})

const failed = results.filter((r) => r.status === 'FAIL')
if (failed.length) process.exit(1)
console.log(`\nAll ${results.length} checks passed against ${base}`)
