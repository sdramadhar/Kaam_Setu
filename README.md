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
| **Database & Queue Schema (`packages/database`, `docker-compose.yml`)** | Prisma schema (PostgreSQL 16 + PostGIS + pgvector) & Redis 7.2 | `5432`, `6379` | Defined for production migration; local runtime uses `JsonFileRepository` under `packages/database/data/*.json` |
| **Isolated Sibling Project** | Port 3000 | `3000` | Preserved completely untouched |

---

## Quickstart & Local Verification

### 1. Environment Setup
Copy `.env.example` to `.env` and set secrets cleanly before starting production deployments:
- Never commit `.env` or credential files.
- Provision administrator accounts securely via CLI (`scripts/bootstrap-admin.ts`), which hashes credentials with PBKDF2-HMAC-SHA512 (100,000 iterations, random 16-byte salt).
- In local sandbox mode (`SMS_PROVIDER=SANDBOX`), one-time OTP challenges print a dynamic 6-digit single-use verification code to the API console (`[OTP CODE]`). Static OTP bypass codes are disabled.

### 2. Run Automated Checks
```powershell
pnpm --filter @shramsetu/web exec tsc --noEmit
pnpm --filter @shramsetu/web run build
node --test tests/unit/core_engine.test.mjs tests/unit/auth_security.test.mjs tests/unit/marketplace_engine.test.mjs tests/unit/ai_copilot_voice.test.mjs tests/unit/enterprise_dispatch.test.mjs tests/unit/attendance_timesheets.test.mjs tests/unit/finos_payments.test.mjs tests/unit/communication_workflow.test.mjs tests/unit/worker_safety.test.mjs tests/unit/skillos_learning.test.mjs tests/unit/enterprise_intelligence.test.mjs tests/unit/production_engineering.test.mjs tests/unit/pwa_sync_engine.test.mjs tests/unit/cross_portal_stage9.test.mjs tests/unit/stage10_security_audit.test.mjs
```

---

## Core Engineering & Governance Guarantees
- **Zero Worker Commission:** Worker payout calculations carry `0.00%` platform fee deduction (`platformCommissionDeductionPaise: 0`).
- **Integer Paise Precision:** Monetary figures are stored and settled in integer paise rather than floating-point numbers.
- **Pessimistic Capacity & Shift Locks:** Booking confirmations enforce idempotency keys, capacity locks (`headcountFilled < headcountRequired`), and overlapping shift checks.
- **Worker Location Privacy:** Public worker discovery applies 300m-500m coordinate jitter.
- **Role-Based Access Control:** Bearer authentication and role guards enforce 401/403 boundaries on worker, employer, and administrator routes.

---

## Stage 10 Audit & Operations Documentation

- [Stage 10 Completion Report](file:///docs/STAGE_10_COMPLETION_REPORT.md)
- [Final Production Audit](file:///docs/FINAL_PRODUCTION_AUDIT.md)
- [Security Audit Report](file:///docs/SECURITY_AUDIT_REPORT.md)
- [Threat Model (STRIDE)](file:///docs/THREAT_MODEL.md)
- [Database Persistence Audit](file:///docs/DATABASE_PERSISTENCE_AUDIT.md)
- [Production Go/No-Go Decision](file:///docs/PRODUCTION_GO_NO_GO.md)
- [Performance & Load Test Report](file:///docs/PERFORMANCE_BENCHMARKS.md)
- [End-to-End Test Report](file:///docs/END_TO_END_TEST_REPORT.md)
- [Implementation Status Ledger](file:///docs/IMPLEMENTATION_STATUS.md)
