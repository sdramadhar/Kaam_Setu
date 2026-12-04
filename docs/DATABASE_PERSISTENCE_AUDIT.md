# Kaam Setu — Independent Database Persistence & Readiness Audit (Stage 10)

**Audit Date:** 2026-12-04  
**Scope:** Data Store Architecture, Concurrency Safety, Zero-Demo-Data Hygiene, and Backup/Restore Integrity.

---

## 1. Honest Runtime vs Target Database Architecture

| Layer | Configured / Authored Artifact | Actual Active Runtime Behavior | Audit Classification |
| :--- | :--- | :--- | :---: |
| **PostgreSQL 16 + PostGIS + pgvector** | `packages/database/prisma/schema.prisma`, `docker-compose.yml` (`postgis/postgis:16-3.4`), `DATABASE_URL` in `.env.example` | Schema and Docker infrastructure are authored, **not actively queried by `apps/api/src/app.ts` at runtime**. | **P0 Blocker for Public Scale** |
| **JSON File Repository (`JsonFileRepository`)** | `packages/database/data/*.json` | **Active runtime storage** backing Express handlers (`users.json`, `workers.json`, `jobs.json`, `bookings.json`, `administrators.json`, `attendance.json`, `audit_logs.json`, `sos_incidents.json`). | **Operational for Local Founder Testing** |
| **Redis 7.2 / BullMQ** | `docker-compose.yml`, `REDIS_URL` | Fallback to in-memory `Map`/`Set` in `SecureSessionManager` and OTP throttling during local runtime. | **P1 Blocker for Multi-Instance** |

> **Transparency Correction:** Previous stage telemetry labeled `/api/v1/admin/metrics/overview` `databaseStatus` as `OPERATIONAL_POSTGRES_POSTGIS`. Stage 10 corrected this field to `OPERATIONAL_JSON_REPOSITORY` and `admin/system-health` to `CONFIGURED_JSON_RUNTIME_ACTIVE` so operational telemetry matches reality.

---

## 2. Concurrency & Race-Condition Analysis

- **Single-Process Lock Behavior:** In Node.js single-process runtime, `POST /api/v1/bookings` checks `processedIdempotencyKeys`, `job.headcountFilled >= job.headcountRequired`, and overlapping confirmed bookings synchronously before mutating memory and persisting JSON files. Verified under concurrent `Promise.all` race test in `tests/unit/stage10_security_audit.test.mjs` (`[200, 409]`).
- **Limitation at Scale:** JSON read-modify-write via `fs.writeFileSync` is NOT safe across multiple Node API worker processes (`cluster`/Kubernetes replicas). Multi-instance deployment MUST switch booking locks to PostgreSQL `SELECT ... FOR UPDATE` transactions via Prisma before scaling beyond one API instance.

---

## 3. Data Hygiene & Backup/Restore Verification

- **Seed / Test File Cleanup Finding:** Inspection of `packages/database/data/` identified seeded initial dataset entries in `jobs.json` / `bookings.json` plus empty 2-byte test scratch artifacts (`test_jobs.json`, `test_persistence_demo.json`, `undefined.json`) created by prior runs. Real production launch requires starting from an empty PostgreSQL database with only provisioned administrator credentials.
- **Backup & Restore Drill (Verified):** Executed an isolated temp-directory backup, file corruption injection, restoration, and SHA-256 parity comparison in `tests/unit/stage10_security_audit.test.mjs` (`PASS`).
