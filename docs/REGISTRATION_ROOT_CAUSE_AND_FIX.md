# Kaam Setu — Critical Registration Recovery: Root Cause & Fix Report

**Date:** 2026-12-04  
**Reported Symptom:** Submitting the Employer / Independent Contractor registration form at `/customer/register` displayed **`[object Object]`**.

---

## 1. Root Cause Analysis

Live inspection across frontend request payloads, Express route handlers, and Zod validation schemas identified three interconnected defects:

1. **OTP Purpose Enum Mismatch (`apps/web/src/app/(customer)/customer/register/page.tsx` & `(worker)/worker/register/page.tsx`):**
   - `RequestOtpSchema` ([packages/validation/src/index.ts](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/packages/validation/src/index.ts)) enforces `purpose: z.enum(['LOGIN', 'REGISTER', 'VERIFY_PHONE', 'RECOVERY'])`.
   - `/customer/register` sent `purpose: 'CUSTOMER_REGISTRATION'` and `/worker/register` sent `purpose: 'REGISTRATION'`, causing immediate HTTP `400` validation rejections on `/api/v1/auth/otp/request`.
2. **Unserialized Zod `.format()` Objects Coerced to `[object Object]` (`apps/api/src/app.ts` & Frontend Auth Pages):**
   - `/api/v1/auth/otp/request`, `/api/v1/auth/otp/verify`, and `/api/v1/auth/refresh` returned `res.status(400).json({ error: parse.error.format() })`, putting a nested object inside `error`.
   - Frontend `fetch` handlers executed `throw new Error(data.error || ...)`, coercing JavaScript error objects directly to `"[object Object]"`.
3. **Role Mapping & Profile Persistence Gaps:**
   - `/customer/register` hardcoded `role: 'EMPLOYER'` regardless of whether the user chose `INDIVIDUAL`, `CONTRACTOR`, or `ENTERPRISE`.
   - Company name and worker primary skill were saved only to `localStorage` rather than persisted to `employer_profiles.json` and `worker_profiles.json`.
   - Worker skill `<select>` options (`CARPENTRY`, `ELECTRICAL`, etc.) did not match canonical `SkillCategory` enum values (`CARPENTER`, `ELECTRICIAN`, etc.).

---

## 2. Corrective Implementation

- **Shared API Error & Phone Normalization (`apps/web/src/lib/api-client.ts`):**
  - Implemented `extractApiErrorDetails`, `extractApiErrorMessage`, and `normalizeIndianMobileInput` supporting strings, Zod `.format()` trees, `fieldErrors`, validation arrays (`errors`/`issues`), HTML gateway pages, HTTP status fallbacks (`400`–`5xx`), and network failures — eliminating `[object Object]` UI errors.
- **API Validation & Persistence (`packages/validation/src/index.ts`, `apps/api/src/app.ts`):**
  - Added `formatValidationError` returning human-readable `error` summary strings alongside structured `fieldErrors` and `details`.
  - Extended `VerifyOtpSchema` with registration fields (`purpose`, `role`, `fullName`, `companyName` optional, `employerType`, `primarySkill`, `preferredLanguage`, `locationConsentGranted`).
  - Added `/api/v1/employers/me/profile` (`GET`/`PUT`), returned `employerProfile` and `workerProfile` in `otp/verify` and `auth/me`, and handled duplicate phone registrations safely without creating duplicate accounts or enabling pre-OTP enumeration.
- **UI Workflows (`customer/register`, `worker/register`, `customer/login`, `worker/login`, `customer/dashboard`, `worker/dashboard`, `customer/onboarding`, `worker/onboarding`, `admin/login`, `customer/bookings/new`, `PwaProvider.tsx`):**
  - Corrected OTP `purpose` to `'REGISTER'` / `'LOGIN'`, mapped account types (`INDIVIDUAL_EMPLOYER`, `CONTRACTOR`, `BUSINESS_EMPLOYER`, `ENTERPRISE_OWNER`), kept company optional for individuals/contractors, added accessible `role="alert"` banners, resend countdowns, consent checks, server profile hydration on dashboards, `Sign Out` cache cleanup, and suppressed floating PWA install banners on auth routes.
