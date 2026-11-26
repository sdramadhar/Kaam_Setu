# ShramSetu AI — Master Test Plan & Quality Assurance Strategy

**Testing Frameworks:** Vitest (Frontend & Shared Packages), Jest/Supertest (Backend APIs), Pytest (Python AI Engine), Playwright (End-to-End Browser Journeys)  

---

## 1. Test Pyramid & Coverage Objectives

```mermaid
graph TD
    A["E2E User Journeys (Playwright): 10%"] --> B["Integration & API Contract Tests (Supertest): 25%"]
    B --> C["Domain Logic & Unit Tests (Vitest & Pytest): 65%"]
```

- **Target Unit Test Line Coverage:** $\ge 80\%$ across domain packages (`packages/validation`, `packages/config`, `apps/api`).
- **Critical Flow Integration:** 100% of state transitions in the Journey State Machine must have automated test cases verifying both valid progressions and rejected invalid transitions.

---

## 2. Test Execution Matrix

| Test Suite | Scope | Target Commands | Environment |
| :--- | :--- | :--- | :--- |
| **Unit Tests** | Shared types, Zod schemas, wage calculation utilities, AI ranking math | `pnpm test:unit` | Local / GitHub Actions (Sandboxed) |
| **API Contract Tests** | NestJS REST endpoints, OpenAPI v3 conformity, Auth guards, Error shapes | `pnpm test:api` | Dockerized PostgreSQL + Redis |
| **Spatial PostGIS Tests** | `ST_DWithin` boundary queries, geofence radius checks, coordinate jittering | `pnpm test:geo` | PostgreSQL 16 with PostGIS 3.4 |
| **Concurrency Tests** | Double-booking prevention with simultaneous dispatch acceptances | `pnpm test:concurrency` | Vitest / Jest parallel workers |
| **E2E Browser Tests** | Employer post job $\rightarrow$ Worker accepts $\rightarrow$ Journey tracking $\rightarrow$ Payment | `pnpm test:e2e` | Playwright Headless Chromium |
| **Accessibility Tests** | Automated WCAG 2.2 AA audit with Axe-core | `pnpm test:a11y` | Next.js running in test harness |

---

## 3. Critical End-to-End Verification Journey

1. **Step 1:** Employer authenticates via OTP (`777888`), selects role `INDIVIDUAL_EMPLOYER`, and posts a job: Masonry, ₹900/day, worksite at Bangalore coordinates `[12.9716, 77.5946]`.
2. **Step 2:** Worker authenticates via OTP, marks status `AVAILABLE`, with home location in Indiranagar `[12.9784, 77.6408]`.
3. **Step 3:** Matching engine calculates distance (4.8 km), verifies Masonry trade, and enqueues dispatch offer.
4. **Step 4:** Worker accepts dispatch offer within 90s window; Digital Work Agreement is generated and hashed.
5. **Step 5:** Worker clicks "Start Journey"; Socket.IO receives location updates; Employer sees real-time ETA countdown.
6. **Step 6:** Worker punches in inside 75m geofence; Attendance is verified.
7. **Step 7:** Shift completion triggered; Employer authorizes mock UPI settlement of 90,000 paise; Digital receipt generated.
