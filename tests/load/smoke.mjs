/**
 * Smoke de carga: N requests concorrentes em /api/health.
 * Falha se taxa de erro > 5% ou latência p95 > 5s.
 *
 * Uso: node tests/load/smoke.mjs [baseUrl] [concurrency] [total]
 */
const baseUrl = process.argv[2] || 'http://127.0.0.1:3000'
const concurrency = Number(process.argv[3] || 20)
const total = Number(process.argv[4] || 100)

async function one() {
  const start = Date.now()
  try {
    const res = await fetch(`${baseUrl}/api/health`)
    return { ok: res.ok, ms: Date.now() - start }
  } catch {
    return { ok: false, ms: Date.now() - start }
  }
}

async function run() {
  const results = []
  let i = 0
  async function worker() {
    while (i < total) {
      const idx = i++
      results[idx] = await one()
    }
  }
  await Promise.all(Array.from({ length: concurrency }, () => worker()))

  const errors = results.filter((r) => !r.ok).length
  const latencies = results.map((r) => r.ms).sort((a, b) => a - b)
  const p95 = latencies[Math.floor(latencies.length * 0.95)] ?? 0
  const errRate = errors / total

  console.log(
    JSON.stringify(
      {
        total,
        concurrency,
        errors,
        errRate: Number(errRate.toFixed(4)),
        p95_ms: p95,
        avg_ms: Math.round(latencies.reduce((a, b) => a + b, 0) / latencies.length),
      },
      null,
      2
    )
  )

  if (errRate > 0.05) {
    console.error('Falha: taxa de erro > 5%')
    process.exit(1)
  }
  if (p95 > 5000) {
    console.error('Falha: p95 > 5000ms')
    process.exit(1)
  }
  console.log('Load smoke OK')
}

run()
