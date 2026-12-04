# Kaam Setu — Authentication API Contract & Verification Ledger

**Verification Date:** 2026-12-04  
**Scope:** Registration, Login, OTP Verification, Profile Persistence & Cross-Portal Auth Endpoints (`:3001` Web + `:4000` API)

---

## 1. Verified Authentication Contracts

| Endpoint | Request Contract | Verified Success / Error Behavior |
| :--- | :--- | :--- |
| **`POST /api/v1/auth/otp/request`** | `{ phoneNumber, purpose: 'LOGIN' \| 'REGISTER' \| 'VERIFY_PHONE' \| 'RECOVERY' }` | Normalizes Indian 10-digit / `+91` / `0` mobiles starting `6-9`; returns `200` with `challengeId`, `sandboxMode`, `expiresInSeconds: 180`; returns `400` with readable string `error` + `fieldErrors` on invalid payload; returns `429` after 3 requests / 10 min; returns `503` in `NODE_ENV=production` if `SMS_PROVIDER=SANDBOX`. |
| **`POST /api/v1/auth/otp/verify`** | `{ challengeId, phoneNumber, otpCode, purpose?, role?, fullName?, companyName?, employerType?, primarySkill?, locationConsentGranted? }` | Verifies single-use SHA-256 OTP (`401` readable string on wrong/expired OTP); creates user + persisted `employerProfile` (`companyName` optional) or `workerProfile` (canonical `SkillCategory`); prevents duplicate user creation on re-registration (`alreadyRegistered: true`); returns `{ user, workerProfile, employerProfile, tokens }`. |
| **`GET /api/v1/auth/me`** | `Authorization: Bearer <accessToken>` | Returns authenticated `user`, persisted `workerProfile`, and persisted `employerProfile` (`401` when missing/invalid). |
| **`GET/PUT /api/v1/employers/me/profile`** | `Authorization: Bearer <accessToken>` + `{ fullName?, companyName?, employerType, city?, preferredLanguage? }` | Persists employer profile changes into `employer_profiles.json` cleanly across API restarts. |
| **`POST /api/v1/auth/admin/login`** | `{ email, password }` | Validates PBKDF2-HMAC-SHA512 with `crypto.timingSafeEqual`, 10-attempt lockout (`429`), no public admin registration. |

---

## 2. Automated & Browser Verification Results

- **Unit & API Lifecycle Suite ([tests/unit/registration_recovery.test.mjs](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/tests/unit/registration_recovery.test.mjs)):** `2/2` passed — verified error normalizer (`[object Object]` eliminated), independent contractor without company name, company employer, individual client, worker registration, duplicate registration handling, wrong/expired OTP, rate limit (`429`), and API restart persistence.
- **Live Chromium End-to-End Verification ([scripts/verify-registration-recovery.mjs](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/scripts/verify-registration-recovery.mjs)):** Passed against live `:3001` & `:4000` across `/customer/register`, `/customer/login`, `/customer/dashboard`, `/worker/register`, `/worker/login`, `/worker/dashboard`, `/admin/login`, `/admin/dashboard` with sanitized screenshots saved in [docs/evidence/registration-recovery](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/registration-recovery).
- **External Provider Disclosure:** `SMS_PROVIDER=SANDBOX` remains active in local mode (`[OTP CODE]` printed to local API console; zero live telecom SMS sent). Live PostgreSQL/PostGIS cutover and real DLT SMS keys remain pending before public production deployment.
