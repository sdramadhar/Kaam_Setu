# Kaam Setu — Production PostgreSQL + PostGIS Architecture & Setup Guide

## 1. Infrastructure Topology (Local Production-Compatible Stack)

| Service | Container / Process | Binding | Purpose |
| :--- | :--- | :--- | :--- |
| PostgreSQL 16.14 + PostGIS 3.7.0 + pgvector 0.8.2 | `kaamsetu-postgres` (`shramsetu-dev-db` image) | `127.0.0.1:5434 -> 5432` | Authoritative marketplace, relational, spatial, and financial persistence (`kaamsetu_db`) |
| Redis 7.4.8 | `shramsetu-dev-redis-1` (`redis:7.4.8-alpine`) | `127.0.0.1:56380 -> 6379` | OTP challenges, session lifecycle, token rotation, rate limiting, and distributed booking locks (`kaamsetu:*` prefix) |
| Backend API Gateway | Node.js / Express (`apps/api/src/main.ts`) | `localhost:4000` | Enforces `REQUIRE_POSTGRES=true` & `REQUIRE_REDIS=true` fail-closed at startup |
| Frontend Web App | Next.js 14 App Router (`apps/web`) | `localhost:3001` | Rewrites `/api/*` to Port 4000 |
| AI & Matching Engine | FastAPI (`services/ai-engine`) | `localhost:8000` | Explainable hyperlocal matching |

> **Port Isolation:** SIH Voice Cloning project on Port `3000` (`sih26104-frontend`) and Port `5433` (`sih26104-postgres`) plus `campustest-*` on `5432`/`6379` remain completely untouched. Ports `5434` and `56380` avoid Windows Hyper-V excluded port conflicts.

---

## 2. Database Role Separation & Least Privilege

- **Schema Owner (`shramsetu`):** Executes Prisma migrations (`prisma migrate deploy`), DDL spatial indexes, and PostgreSQL triggers (`DATABASE_ADMIN_URL`).
- **Application Role (`kaamsetu_app`):** Used exclusively by the Express API (`DATABASE_URL`). Granted `SELECT, INSERT, UPDATE, DELETE` on tables and `USAGE, SELECT` on sequences in `public`; never owns tables or runs schema DDL.

---

## 3. Prisma ORM Schema, PostGIS Spatial Indexes & Triggers

- **Schema:** `packages/database/prisma/schema.prisma` (`110` domain models covering Identity, Worker Profiles, Employer Profiles, Worksites, Jobs, Bookings, Work Agreements, Attendance, FinOS Ledgers, Messaging, Safety SOS, SkillOS, Welfare, Analytics, and `AdministratorAccount`).
- **Initial Versioned Migration:** `packages/database/prisma/migrations/20261206000100_init_kaamsetu_postgis/migration.sql`
  - Provisions `postgis`, `vector`, and `uuid-ossp` extensions.
  - Creates `USING GIST` spatial indexes (`idx_worker_profile_service_geog`, `idx_worksite_location_geog`, `idx_job_location_geog`).
  - Installs PostgreSQL `BEFORE INSERT OR UPDATE` triggers (`kaamsetu_sync_worker_geog()` and `kaamsetu_sync_location_geog()`) to keep `geography(Point, 4326)` columns synchronized automatically whenever `latitude`/`longitude` coordinates are persisted.
- **Connection Pooling & Health:** Managed in `packages/database/src/client.ts` (`PrismaClient` + `pg.Pool` + `checkInfrastructureHealth()`), wired into `GET /api/v1/health` (returns HTTP `503 DEGRADED_UNAVAILABLE` when required infrastructure drops) and `GET /api/v1/admin/system-health`.

---

## 4. Spatial Discovery & Worker Privacy

Implemented in `packages/database/src/geospatial.ts`:
- `queryNearbyWorkersPostGIS`: Queries active, non-suspended, location-consented workers using `ST_DWithin` and orders by `ST_Distance(..., false)`, enforcing optional skill/availability/wage/verification filters and applying deterministic `300m–500m` coordinate privacy jitter via `applyPrivacyLocationJitter()`.
- `queryNearbyJobsPostGIS`: Queries `PUBLISHED` jobs within `ST_DWithin` and returns `distanceMeters`.
- `verifyWorksiteGeofencePostGIS`: Computes worksite attendance perimeter compliance using `ST_Distance` spheroid meters.

---

## 5. Dependency Security Audit Summary

`pnpm audit --json` identified transitive/upstream advisories primarily in:
- `next` (`@14.2.35` -> upstream patches documented in `>=15.5.29`, major App Router upgrade deferred from Stage 11 to avoid breaking Next 14 contracts).
- `zod` (`@3.23.x` -> upstream patch in `>=4.6.6`, major schema upgrade deferred from Stage 11).
- `postcss` (`>=8.5.10`–`8.5.23`) and `turbo` (`>=2.9.14`).
All non-breaking dependency hygiene and runtime RBAC/rate-limit/Redis protections remain enforced locally while major framework upgrades are tracked for dedicated upgrade verification.
