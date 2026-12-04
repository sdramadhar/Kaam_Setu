# Kaam Setu (काम सेतु) — Performance Benchmarks & Local Load Report (Stage 10)

**Measurement Date:** 2026-12-04  
**Benchmark Script:** `scripts/benchmark-stage10.mjs` against live `http://127.0.0.1:4000` (`node --experimental-strip-types apps/api/src/main.ts`)  
**Environment:** Windows 11 x64 Local Stack (`Node.js`, `Next.js 14.2.35`, Express 4 API on Port `4000`, Next.js production server on Port `3001`, FastAPI on Port `8000`)

> **Measurement Scope Disclosure:** All metrics below were directly measured on a single local loopback host (`127.0.0.1`). Multi-node cloud network latency, mobile 4G/2G packet loss, and PostgreSQL/PostGIS disk query execution plans are **not** included and must be benchmarked in cloud staging before public rollout.

---

## 1. Observed Local API Concurrency Benchmark (`scripts/benchmark-stage10.mjs`)

| Endpoint | Total Requests | Concurrency | Success Rate (Expected HTTP) | Min (ms) | P50 / Median (ms) | P95 (ms) | Max (ms) | Throughput (RPS) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **`GET /api/v1/health`** | 80 | 20 | **100%** (`200`) | 8.56 | 53.45 | 146.47 | 222.68 | 200.26 |
| **`GET /api/v1/jobs`** | 60 | 15 | **100%** (`200`) | 11.70 | 22.93 | 28.43 | 28.75 | 615.87 |
| **`GET /api/v1/workers/discover`** | 60 | 15 | **100%** (`200`) | 6.14 | 16.49 | 24.65 | 26.03 | 855.65 |
| **`POST /api/v1/copilot/message`** | 45 | 15 | **100%** (`200`) | 20.32 | 24.77 | 94.39 | 96.18 | 296.78 |
| **`GET /api/v1/admin/metrics/overview` (Unauth Guard)** | 45 | 15 | **100%** (`401`) | 5.88 | 10.59 | 14.96 | 15.07 | 1136.40 |

---

## 2. Production Next.js Bundle Budget (`pnpm --filter @shramsetu/web run build`)

- **Shared First Load JS:** `87.3 kB` (`chunks/2749-ed13a61be644be77.js` 31.7 kB + `chunks/5b8f0dd8-43fdf17f205da002.js` 53.6 kB + 1.9 kB shared)
- **Routes Compiled:** 37/37 routes cleanly (`○` Static prerendered: 36 routes, `ƒ` Dynamic: `/workers/[id]`)
- **Representative Route Payloads:**
  - `/` (`5.64 kB` route, `102 kB` First Load JS)
  - `/worker/dashboard` (`6.55 kB` route, `113 kB` First Load JS)
  - `/customer/dashboard` (`7.12 kB` route, `113 kB` First Load JS)
  - `/admin/dashboard` (`8.16 kB` route, `104 kB` First Load JS)
