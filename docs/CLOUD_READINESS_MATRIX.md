# Kaam Setu (काम सेतु) — Cloud Deployment Readiness Matrix

**Release Target:** Phase 17 Production & Staging Infrastructure  
**Verification Date:** November 2026  
**Auditor:** Autonomous Systems & Cloud Architecture Team  

---

## 1. Executive Summary

This readiness matrix audits every core subsystem of Kaam Setu against cloud staging and production criteria. Kaam Setu is engineered as a cloud-native, 12-factor application adhering strictly to Indian regulatory standards (Digital Personal Data Protection Act 2023, RBI Guidelines on payment aggregator tokens, and statutory integer paise precision).

| Subsystem | Readiness Tier | Primary Cloud Runtime | Persistence / State | Redundancy & HA |
| :--- | :--- | :--- | :--- | :--- |
| **apps/web** (Next.js 14) | **Tier 1 (Ready)** | Containerized Cloud Run / CDN | Stateless (PWA static cache) | Multi-Zone Auto-scaling (1–10 instances) |
| **apps/api** (Node.js/Express) | **Tier 1 (Ready)** | Containerized Cloud Run / ECS | Managed PostgreSQL 16 + Redis | Multi-Zone Auto-scaling (2–20 instances) |
| **services/ai-engine** (FastAPI) | **Tier 1 (Ready)** | Containerized Cloud Run / ECS | Stateless embeddings & inference | Auto-scaling (1–5 instances) |
| **PostgreSQL 16 (PostGIS)** | **Tier 1 (Ready)** | Cloud SQL / RDS PostgreSQL 16 | SSD Persistent Disk (ext4) | Automated Multi-AZ failover & PITR |
| **Redis 7.2** (MemoryStore) | **Tier 1 (Ready)** | Google MemoryStore / ElastiCache | In-memory with AOF persistence | Primary-Replica with auto-failover |
| **apps/background-worker** | **Tier 1 (Ready)** | Cloud Tasks / BullMQ Worker | Redis Queue backing | Scalable job worker queue |

---

## 2. Subsystem-by-Subsystem Readiness Evaluation

### 2.1 Next.js 14 Web Frontend (`apps/web`)
- **Status:** READY (Production build verified, prerendered static assets, PWA manifest valid).
- **Health Probes:**
  - Liveness: HTTP `GET /` (returns 200 OK within 50ms).
  - Readiness: Static asset verification (`/_next/static`).
- **Config & Secrets:** `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_APP_ENV`. Zero sensitive private keys bundled in client code.
- **Security Posture:** Non-root Alpine user (`nextjs:1001`), Content Security Policy (CSP), strict HSTS headers.

### 2.2 Express Core API Gateway (`apps/api`)
- **Status:** READY (All 144 unit and integration tests passing; clean decoupled architecture).
- **Health Probes:**
  - Liveness: HTTP `GET /health` (`status: "healthy"`, timestamp, memory check).
  - Readiness: HTTP `GET /health/ready` (validates active DB connection and Redis ping).
- **Graceful Shutdown:** Implements `SIGTERM` and `SIGINT` interceptors with 15-second drain window for in-flight requests.
- **Security Posture:** Non-root execution (`kaamsetu:1001`), rate-limiting, CORS origin confinement, JWT bearer authentication with rotation.

### 2.3 FastAPI AI & Multilingual Matching Engine (`services/ai-engine`)
- **Status:** READY (Python 3.11 with FastAPI, Uvicorn, SciPy/NumPy vector similarity).
- **Health Probes:**
  - Liveness: HTTP `GET /health` (`status: "healthy"`).
- **Concurrency & Scaling:** Uvicorn with ASGI multi-worker concurrency; stateless horizontal scaling.

### 2.4 Database & Persistence Layer (`packages/database`)
- **Engine:** PostgreSQL 16 with PostGIS extension for spatial queries (`ST_DWithin`, spatial indexes `GIST`).
- **Migration Strategy:** Prisma migrations (`npx prisma migrate deploy`) triggered during CI/CD pre-deployment hook.
- **Failover & DR:** Target Cloud SQL with automated daily snapshot backups, 7-day retention, and point-in-time recovery (PITR).

---

## 3. Verification Sign-Off Checklist

- [x] Multi-stage Dockerfiles written and verified for all containers.
- [x] Zero hardcoded production credentials in source code.
- [x] Local docker-compose staging configuration prepared (`docker-compose.staging.yml`).
- [x] CI/CD test automation runs with 100% pass rate.
- [x] Integer paise monetary precision verified across all financial routes.
- [x] Geolocation coordinate jitter (300m–500m) verified for privacy compliance.
