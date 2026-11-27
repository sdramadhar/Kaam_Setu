# Kaam Setu (काम सेतु) — Cloud Observability, Logging & SRE Guide

**Subsystems Covered:** `apps/web`, `apps/api`, `services/ai-engine`, Cloud SQL, Redis  
**Monitoring Framework:** OpenTelemetry, Prometheus Metrics, Structured JSON Logging (Pino), Google Cloud Logging  

---

## 1. Service Level Objectives (SLOs) & Error Budgets

| Metric / Objective | Target SLO | Measurement Window | Alert Threshold | Remediation Action |
| :--- | :--- | :--- | :--- | :--- |
| **API Availability** | 99.9% uptime | 30-day rolling | Availability < 99.5% over 5m | Auto-scale pods; trigger SRE pager |
| **P95 API Latency** | < 250 ms | 5-minute window | P95 > 500 ms over 10m | Scale database connection pool; check slow queries |
| **P99 API Latency** | < 800 ms | 5-minute window | P99 > 1500 ms over 5m | Profile Redis cache hit ratio & locks |
| **Matching Engine Latency** | < 400 ms | 5-minute window | P95 > 800 ms over 5m | Horizontal auto-scale FastAPI instances |
| **Web Frontend FCP** | < 1.2 s | Real-User Monitoring | P75 > 2.0 s | Review CDN asset caching headers |
| **Failed Payment Rate** | < 0.5% | 1-hour window | Error rate > 1.0% | Failover to secondary UPI payment gateway |

---

## 2. Health & Readiness Probe Endpoints

### 2.1 API Gateway Probes (`apps/api`)
- **Liveness Probe:** `GET /health`
  - Response: `{ "status": "healthy", "timestamp": "...", "uptime": 12450.2, "service": "@shramsetu/api" }`
  - Interval: 15s | Timeout: 5s | Failure Threshold: 3
- **Readiness Probe:** `GET /health/ready`
  - Validates active database connection (`SELECT 1`), Redis `PING`, and AI engine connectivity.
  - Return code: 200 OK when ready; 503 Service Unavailable during startup or dependency failure.

### 2.2 AI Engine Probes (`services/ai-engine`)
- **Liveness Probe:** `GET /health`
  - Response: `{ "status": "healthy", "service": "kaamsetu-ai-engine" }`
  - Port: 8000

### 2.3 Web Frontend Probes (`apps/web`)
- **Liveness Probe:** `GET /`
  - Verifies server-side HTML rendering returns 200 OK within 200ms.

---

## 3. Structured Logging Standard

All microservices output single-line NDJSON logs to `stdout`/`stderr` adhering to OpenTelemetry schemas:

```json
{
  "timestamp": "2026-11-27T17:30:00.123Z",
  "level": "info",
  "service": "@shramsetu/api",
  "environment": "staging",
  "traceId": "7b82f8d91a243af8",
  "spanId": "e9fe13f791a2",
  "userId": "usr_99812",
  "role": "WORKER",
  "method": "POST",
  "path": "/api/v1/jobs/apply",
  "statusCode": 201,
  "durationMs": 42.15,
  "message": "Worker submitted application for job_104"
}
```
