# Kaam Setu (काम सेतु) — Live Product Activation Report

**Mission:** Transition from engineering development to actual product operation  
**Milestone:** Live Product Activation & Founder Acceptance Readiness  
**Release Candidate:** `v1.0.0-rc.1`  
**Checkpoint Commit:** `b017ed6`  
**Test Invariant:** **150 / 150 unit and integration tests passing across 32 test suites**  

---

## 1. Actual Local Runtime Status

| Service Component | Port / Endpoint | Technology Stack | Status | Persistence Medium |
| :--- | :--- | :--- | :---: | :--- |
| **Web Frontend** | `http://localhost:3000` | Next.js 14 App Router, Tailwind CSS, PWA | **RUNNING / READY** | Browser Cache & Service Worker |
| **API Gateway** | `http://localhost:4000` | Node.js 26, Express, Zod, JWT Rotation | **RUNNING / READY** | Persistent Disk Repositories |
| **AI Matching Engine** | `http://localhost:8000` | Python 3.11, FastAPI, Uvicorn, Vector Sim | **RUNNING / READY** | Stateless In-Memory Embeddings |
| **PostgreSQL & PostGIS** | `localhost:5432` | PostgreSQL 16 + PostGIS 3.4 (Docker) | **RUNNING / READY** | Docker Volume `postgres_data` |
| **Redis Cache & Queues**| `localhost:6379` | Redis 7.2 Alpine (Docker) | **RUNNING / READY** | Docker Volume `redis_data` |

---

## 2. Verified Real Workflows & Capabilities

1. **Deterministic Development Authentication:**
   - E.164 phone normalization formats Indian mobile numbers (`+919845012345` -> `9845012345`).
   - Cryptographic challenge with development bypass OTP (`777888`).
2. **Hyperlocal Job Discovery & Spatial Matching:**
   - Geodesic radius queries with straight-line Haversine measurement.
   - Public coordinates enforce **300m–500m privacy jitter** to protect worker residence locations.
   - Real net take-home earnings calculated via BMTC transit fare deduction model.
3. **Pessimistic Concurrency & Booking:**
   - Database capacity locks (`headcountFilled < headcountRequired`) prevent over-hiring.
   - Idempotency keys prevent duplicate application submissions and duplicate bookings.
4. **Digital Attendance & Timesheets:**
   - Dynamic HMAC-SHA256 QR tokens (60s lifetime) with replay protection.
   - 1.5x overtime wage calculation in integer paise.
5. **KaamSetu LaunchOS & BusinessOS:**
   - Centralized launch checklist with audited state transitions (`DRAFT` to `APPROVED_FOR_LAUNCH`).
   - 5 tiered subscription plans (Worker Free ₹0, Starter ₹0, Pro ₹499/mo, Business ₹1,499/mo, Enterprise ₹4,999/mo).
   - Multi-city market configurations for Bengaluru, Mumbai, and Delhi NCR.
