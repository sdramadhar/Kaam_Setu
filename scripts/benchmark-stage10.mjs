const BASE_API = 'http://127.0.0.1:4000';

async function benchEndpoint(name, url, init, totalRequests = 60, concurrency = 15, expectedStatus = 200) {
  const latencies = [];
  const statusCounts = {};
  const startAll = performance.now();

  let index = 0;
  async function worker() {
    while (index < totalRequests) {
      index++;
      const t0 = performance.now();
      try {
        const res = await fetch(url, init);
        await res.arrayBuffer();
        const dt = performance.now() - t0;
        latencies.push(dt);
        statusCounts[res.status] = (statusCounts[res.status] || 0) + 1;
      } catch (err) {
        const dt = performance.now() - t0;
        latencies.push(dt);
        statusCounts.ERR = (statusCounts.ERR || 0) + 1;
      }
    }
  }

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const totalTimeMs = performance.now() - startAll;
  latencies.sort((a, b) => a - b);

  const pct = (p) => latencies[Math.min(latencies.length - 1, Math.floor(p * latencies.length))] || 0;
  const okCount = statusCounts[expectedStatus] || 0;

  return {
    endpoint: name,
    totalRequests,
    concurrency,
    expectedStatus,
    successRatePct: Number(((okCount / totalRequests) * 100).toFixed(2)),
    statusCounts,
    minMs: Number((latencies[0] || 0).toFixed(2)),
    p50Ms: Number(pct(0.5).toFixed(2)),
    p95Ms: Number(pct(0.95).toFixed(2)),
    maxMs: Number((latencies[latencies.length - 1] || 0).toFixed(2)),
    rps: Number(((totalRequests / totalTimeMs) * 1000).toFixed(2)),
  };
}

async function main() {
  const summary = [];
  summary.push(await benchEndpoint('GET /api/v1/health', `${BASE_API}/api/v1/health`, undefined, 80, 20, 200));
  summary.push(await benchEndpoint('GET /api/v1/jobs', `${BASE_API}/api/v1/jobs`, undefined, 60, 15, 200));
  summary.push(await benchEndpoint('GET /api/v1/workers/discover', `${BASE_API}/api/v1/workers/discover`, undefined, 60, 15, 200));
  summary.push(
    await benchEndpoint(
      'POST /api/v1/copilot/message',
      `${BASE_API}/api/v1/copilot/message`,
      {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ message: 'electrician', language: 'en', role: 'EMPLOYER' }),
      },
      45,
      15,
      200
    )
  );
  summary.push(
    await benchEndpoint('GET /api/v1/admin/metrics/overview (unauth 401 guard)', `${BASE_API}/api/v1/admin/metrics/overview`, undefined, 45, 15, 401)
  );

  console.log(JSON.stringify({ timestamp: new Date().toISOString(), baseUrl: BASE_API, summary }, null, 2));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
