# Kaam Setu (काम सेतु) — Pilot Readiness Matrix

**Document Purpose:** Independent audit of every subsystem for controlled community field trials.  
**Classification Date:** November 2026  
**Auditor:** Principal Software Architect, Startup CTO & Field Operations Team  

---

## 1. Classification Scheme

Every subsystem and functional module is strictly classified under one of the following evidence-backed statuses:
- **Verified Locally (VL):** Automated tests and local runtimes pass with 100% assertions.
- **Verified in Staging (VS):** Multi-container staging configuration (`docker-compose.staging.yml`) builds and passes smoke checks.
- **Verified on Physical Device (VPD):** Tested on real hardware (Android/iOS) under physical conditions. *(Pending founder physical rehearsal)*
- **Ready for Controlled Field Testing (RCFT):** Engineering complete, safety guards active, ready for consenting participants.
- **Sandbox Only (SO):** External APIs (SMS, UPI payments, Aadhaar KYC) running on local cryptographic sandbox adapters.
- **External Credentials Required (ECR):** Needs production API keys (e.g. Razorpay Route live keys, Gupshup/Bhashini tokens).
- **Founder Approval Required (FAR):** Sensitive operational gates (Four-Eyes public release, paid cloud provisioning).
- **Blocked (B):** Functional dependencies missing or non-operational.
- **Not Implemented (NI):** Out of scope or deferred.

---

## 2. Comprehensive Subsystem Audit

| Subsystem | Status | Evidence & Test Coverage | Dependencies & Operational Boundary |
| :--- | :---: | :--- | :--- |
| **Worker Application (PWA Web)** | **RCFT / VL** | Next.js 14 prerendered, 5-tab worker bottom nav, Voice Copilot mic button, `manifest.json` | Runs locally & staging; tested at 320px–768px viewports. |
| **Employer Web Dashboard** | **RCFT / VL** | Job posting, worker applicant review, counteroffer negotiation, supervisor dispatch | Connected to database persistence. |
| **Contractor & Multi-Worker Tower** | **RCFT / VL** | `GET /api/v1/organizations/:id/control-tower` tested in `geospatial_tracking.test.mjs` | Multi-worker live tracking & ETA summary. |
| **Superadmin Command Center** | **RCFT / VL** | `INT-005` Four-Eyes approval & platform health verified | Requires dual-admin sign-off for critical changes. |
| **Authentication & E.164 Phone OTP**| **SO / VL** | Cryptographic salted SHA-256 OTP challenge, 180s expiry, replay prevention | Sandbox SMS adapter active (no telecom costs incurred). |
| **Job Marketplace & Matching Engine**| **RCFT / VL** | 28-field job schema, statutory floors, 6-factor composite matching | Multilingual trade taxonomy (EN, HI, KN). |
| **Pessimistic Concurrency Booking** | **RCFT / VL** | Capacity bounds, idempotency keys, overlapping shift checks (`BOOK-001`) | Prevents double-booking at database transaction level. |
| **GPS Telemetry QA & Smoothing** | **RCFT / VL** | 120m accuracy cap, 180s staleness rejection, 140 km/h teleport filter, moving avg | Active in `geospatial_tracking.test.mjs`. |
| **Multimodal Routing Engine** | **RCFT / VL** | 6 transport modes, road circuity factor 1.28x, turn-by-turn maneuvers | Local simulated routing engine with OSRM fallback specs. |
| **Dynamic ETA & Travel Optimization**| **RCFT / VL** | Adaptive speed blending (60% observed / 40% baseline), delay detection | Zero fabricated traffic; transparent confidence flags. |
| **Worker Location Privacy Jitter** | **RCFT / VL** | Mandatory 300m–500m coordinate jitter on public discovery endpoints | DPDP Act compliant; exact coordinates hidden. |
| **Geofence Arrival & Dwell-Time** | **RCFT / VL** | 75m perimeter check with 15m exit hysteresis & 15s dwell confirmation | Assists digital attendance; prevents wage denial errors. |
| **Offline Breadcrumb Buffer & Sync** | **RCFT / VL** | Local bounded FIFO queue, sequence preservation, batch replay sync | Syncs when network reconnects. |
| **Digital Attendance (Dynamic QR)** | **RCFT / VL** | HMAC-SHA256 dynamic QR tokens (60s lifetime), replay protection (`ATT-001`) | Digital timesheet engine with 1.5x overtime model. |
| **Financial Ledger & UPI Sandbox** | **SO / VL** | Double-entry balanced journal, integer paise precision, idempotency (`FIN-001`) | **Live payments strictly disabled; sandbox only.** |
| **Multilingual Voice AI Copilot** | **SO / VL** | Hindi/Kannada phonetic parser, action token confirmations (`act_...`) | Sandbox speech adapter active; protects consequential actions. |
| **Emergency SOS & Worker Safety** | **RCFT / VL** | Cryptographic time-limited tokens (`sos_...`), unauthenticated public link | **Emergency services integration disabled during testing.** |
| **Digital Skill Passport & Learn** | **RCFT / VL** | Tamper-evident passport, QR verification, microlearning offline progress | Verified in `SKL-001` through `SKL-007`. |
| **Pilot Management & Field CRM** | **RCFT / VL** | Cohort management (BLR Koramangala & HSR), Four-Eyes release gate (`LAUNCH-004`) | Tested in `LAUNCH-001` through `LAUNCH-004`. |
| **Cloud Staging Deployment** | **FAR / ECR** | Terraform specs & multi-stage Dockerfiles ready; zero unapproved paid resources | Deployment-ready; cloud staging deployment pending founder approval. |

---

## 3. Deployment Reality Statement

- **Local Development Runtime:** ACTIVE and fully verified.
- **Local Multi-Container Staging Runtime:** READY via `docker-compose.staging.yml`.
- **Actual Cloud Staging URL:** Currently NOT provisioned on external cloud to honor the non-negotiable rule ("Do not create paid cloud resources without founder approval").
- **Live Payments:** Strictly DISABLED.
- **Telecom SMS:** Sandboxed locally.
- **Physical Device Field Testing:** Handover guide prepared for founder and team execution.
