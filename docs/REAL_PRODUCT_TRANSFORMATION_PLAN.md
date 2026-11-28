# Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು) — Real Product Transformation Plan

**Document Version:** 1.0.0  
**Phase:** Phase 21 — Real Product Transformation, Multi-Portal Architecture, Secure Role-Based Authentication, Database-Driven Marketplace and Zero-Demo Production Experience  
**Date:** November 2026  
**Auditor & Architect:** Founding CTO, Principal Software Architect & QA Lead  
**Repository:** `https://github.com/sdramadhar/Kaam_Setu.git` on `main`  

---

## 1. Executive Summary & Problem Statement

### The Critical Defect:
In previous phases, while backend engines, PostgreSQL/PostGIS models, state machines, and cryptographic verification suites were rigorously implemented, the Next.js frontend in `apps/web/src/app/page.tsx` was structured as an **all-in-one engineering demonstration page**. 
- A single horizontally scrolling navigation bar exposed 20+ engineering modules simultaneously.
- A client-side role dropdown toggled views arbitrarily without cryptographic session verification.
- Mock worker cards and synthetic pilot metrics were rendered directly in client view.

### The Transformation:
Phase 21 completely decouples and transforms the application into a **real, enterprise-grade multi-portal production marketplace**:
1. **Public Website (`/`, `/about`, `/how-it-works`, `/services`, `/find-workers`, `/find-work`):** Clean, professional brand identity, zero internal engineering phase references, clear CTAs for workers and employers.
2. **Worker Portal (`/worker/login`, `/worker/register`, `/worker/onboarding`, `/worker/dashboard`, etc.):** Dedicated low-literacy mobile-first bottom navigation, real job discovery, authenticated timesheets, Rozgar Copilot, and verifiable Skill Passport.
3. **Customer / Employer Portal (`/customer/login`, `/customer/register`, `/customer/onboarding`, `/customer/dashboard`, etc.):** Worksite creation, job posting, applicant management, live Control Tower arrival monitoring, and invoice history.
4. **Administrator Portal (`/admin/login`, `/admin/dashboard`, `/admin/users`, `/admin/launchos`, etc.):** Secure administrative bootstrap CLI, granular RBAC, LaunchOS state oversight, and real database-driven analytics.
5. **Zero Demo Data Policy:** Complete elimination of client-side synthetic worker cards, fake metrics, and hardcoded badges in production paths. Every screen supports empty, loading, error, and real data states.
6. **Port Realignment:** Next.js frontend configured on port **3001** (preserving the existing SIH service on 3000), API Gateway on **4000**, and AI Engine on **8000**.

---

## 2. Multi-Portal Route Architecture

```
apps/web/src/app/
├── (public)/
│   ├── page.tsx                     # Landing Page (CTAs, Benefits, Trust)
│   ├── about/page.tsx               # About Kaam Setu
│   ├── how-it-works/page.tsx        # How It Works (Workers & Customers)
│   ├── services/page.tsx            # Trade & Skill Categories
│   ├── privacy/page.tsx             # Privacy Policy (DPDP Act 2023)
│   └── terms/page.tsx               # Terms of Service
├── (worker)/
│   └── worker/
│       ├── login/page.tsx           # Worker Mobile OTP Login
│       ├── register/page.tsx        # Worker Registration
│       ├── onboarding/page.tsx      # 5-Step Multilingual Onboarding
│       └── dashboard/page.tsx       # Dedicated Worker Dashboard & Mobile Nav
├── (customer)/
│   └── customer/
│       ├── login/page.tsx           # Customer Mobile/Email Login
│       ├── register/page.tsx        # Customer Registration
│       └── dashboard/page.tsx       # Customer Dashboard & Worksite Control
└── (admin)/
    └── admin/
        ├── login/page.tsx           # Administrator MFA Login
        └── dashboard/page.tsx       # Superadmin Command Center & Audit
```

---

## 3. Database Persistence & Zero-Demo Policy

- **Real Database Persistence:** All registered workers, customer profiles, worksites, jobs, applications, and bookings persist in PostgreSQL 16 (or `JsonFileRepository` in local mode).
- **Empty States:** When a customer searches for electricians in an area with zero registered electricians, the system explicitly returns an empty array with an encouraging prompt: *"No verified electricians available in this locality yet."* No synthetic workers are ever injected into production queries.
- **Backend Role Guarding:** Express middleware inspects JWT claims and enforces RBAC on all routes (`/api/v1/worker/*`, `/api/v1/customer/*`, `/api/v1/admin/*`), returning `403 Forbidden` for cross-portal attempts.

---

## 4. Administrative Account Provisioning Architecture

- Public registration of administrator accounts is strictly forbidden.
- Admin bootstrap CLI script: `scripts/bootstrap-admin.ts` / `pnpm admin:bootstrap`.
- Admins authenticate via `/admin/login` with bcrypt-hashed passwords and MFA session enforcement.
