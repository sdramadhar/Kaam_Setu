# Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)

> **Connecting Skills. Creating Livelihoods.**  
> An AI-powered hyperlocal employment, workforce management, worker protection, financial transparency, and skill development ecosystem.

---

## Architecture & Port Topology (Local Stack)

| Service | Runtime / Framework | Port | Health / Entry URL |
| :--- | :--- | :---: | :--- |
| **Web Frontend (`apps/web`)** | Next.js 14 App Router, Tailwind CSS, PWA | `3001` | http://127.0.0.1:3001 |
| **Core API (`apps/api`)** | Node.js + Express 4 + Zod Validation | `4000` | http://127.0.0.1:4000/api/v1/health |
| **AI Matching Engine (`services/ai-engine`)** | Python FastAPI + Uvicorn | `8000` | http://127.0.0.1:8000/health |
| **Database & Spatial Layer (`packages/database`)** | PostgreSQL 16 + PostGIS 3.7 + pgvector (110 Prisma tables) | `5434` | Authoritative persistence via `kaamsetu_db` (`REQUIRE_POSTGRES=true`) |
| **Session & Rate-Limit Store** | Redis 7.4 | `56380` | Active OTP challenges, session rotation, locks, and Nominatim throttling (`REQUIRE_REDIS=true`) |
| **Geospatial & Routing** | OpenStreetMap + Leaflet + OSRM + Nominatim | Browser / API | Client map tiles/markers, rate-limited geocoding, OSRM road polylines & ETA (honest Haversine fallback when offline) |
| **Isolated Sibling Project** | Port 3000 | `3000` | Preserved completely untouched |

---

## Quickstart & Local Verification

### 1. Environment Setup
Copy `.env.example` to `.env` and set secrets cleanly before starting production deployments:
- Never commit `.env` or credential files.
- Provision administrator accounts securely via CLI (`scripts/bootstrap-admin.ts`), which hashes credentials with PBKDF2-HMAC-SHA512 (100,000 iterations, random 16-byte salt).
- In local sandbox mode (`SMS_PROVIDER=SANDBOX`), one-time OTP challenges print a dynamic 6-digit single-use verification code to the API console (`[OTP CODE]`). Static OTP bypass codes are disabled.

### 2. Start Local Development
From the repository root, install workspace dependencies, start PostgreSQL and Redis, then launch the configured development services:
```powershell
pnpm install
docker compose up -d postgres redis
pnpm dev
```

The web app is served at http://127.0.0.1:3001 and the API at http://127.0.0.1:4000.

### 3. Run Automated Checks
```powershell
pnpm --filter @shramsetu/api run check-types
pnpm --filter @shramsetu/web exec tsc --noEmit
pnpm --filter @shramsetu/web run lint
pnpm --filter @shramsetu/web run build
node --experimental-strip-types --test tests/unit/stage11_postgres_redis.test.mjs
```

### 3. Repository Commit Checks
Before committing changes:
- Review `git diff` for secrets, credentials, `.env` files, local build caches, and private user data.
- Run the smallest relevant targeted check, then broader checks for shared or cross-service changes.
- Keep the commit scoped to one functional change and include a clear conventional commit message.

---

## Core Engineering & Governance Guarantees
- **Zero Worker Commission:** Worker payout calculations carry `0.00%` platform fee deduction (`platformCommissionDeductionPaise: 0`).
- **Integer Paise Precision:** Monetary figures are stored and settled in integer paise rather than floating-point numbers.
- **Pessimistic Capacity & Shift Locks:** Booking confirmations enforce idempotency keys, capacity locks (`headcountFilled < headcountRequired`), and overlapping shift checks.
- **Worker Location Privacy:** Public worker discovery applies 300m-500m coordinate jitter.
- **Role-Based Access Control:** Bearer authentication and role guards enforce 401/403 boundaries on worker, employer, and administrator routes.

---

## Stage 10 & Stage 11 Documentation

- [Stage 11 Completion Report](docs/STAGE_11_COMPLETION_REPORT.md)
- [Stage 10 Completion Report](docs/STAGE_10_COMPLETION_REPORT.md)
- [Final Production Audit](docs/FINAL_PRODUCTION_AUDIT.md)
- [Security Audit Report](docs/SECURITY_AUDIT_REPORT.md)
- [Threat Model (STRIDE)](docs/THREAT_MODEL.md)
- [Database Persistence Audit](docs/DATABASE_PERSISTENCE_AUDIT.md)
- [Production Go/No-Go Decision](docs/PRODUCTION_GO_NO_GO.md)
- [Performance & Load Test Report](docs/PERFORMANCE_BENCHMARKS.md)
- [End-to-End Test Report](docs/END_TO_END_TEST_REPORT.md)
- [Implementation Status Ledger](docs/IMPLEMENTATION_STATUS.md)
