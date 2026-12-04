# Kaam Setu — STRIDE Threat Model (Stage 10 Verified)

**Audit Date:** 2026-12-04  
**Scope:** Actual controls implemented vs deferred controls required prior to public internet launch.

| Category | Threat Vector | Implemented Control (Verified) | Remaining Gap Before Public Launch |
| :--- | :--- | :--- | :--- |
| **Spoofing** | Forged bearer token (`kat_*`) or stolen admin session | `SecureSessionManager` validates opaque SHA-256 hashed access tokens mapped to active non-expired sessions in memory; admin login hashes password via PBKDF2-HMAC-SHA512 (100k iterations, `timingSafeEqual`). | Sessions stored in process memory rather than Redis; admin TOTP 2FA verification is not yet enforced server-side. |
| **Spoofing** | Brute-force OTP or admin login guessing | OTP challenges expire in 180s with 5-attempt cap; `/api/v1/auth/admin/login` throttles >10 failures per 15-minute window (`429`). | Per-IP rate limiting is process-local (`Map`); public deployment requires shared Redis/WAF throttling. |
| **Tampering** | Altering agreement wage/terms after signing | Work agreements carry SHA-256 integrity checksums; wage amounts strictly validated as positive integer paise via Zod. | Agreements are currently persisted to local JSON files in default runtime rather than append-only PostgreSQL audit tables. |
| **Repudiation** | Disputing admin moderation actions | `PATCH /api/v1/admin/users/:id/status` enforces `authenticate + requireAdmin`, derives `adminId` from authenticated token (never `req.body`), and appends audit logs. | Logs write to local `audit_logs.json`; production deployment should stream immutable audit events to central SIEM/cloud logging. |
| **Information Disclosure** | Unauthorized access to worker earnings, attendance, messages, SOS, or admin PII | Stage 5-8 routes enforce `authenticate` + participant/IDOR checks (`403`); public worker discovery masks exact coordinates with 300m-500m privacy jitter. | Public deployment requires HTTPS/TLS enforcement and dependency CVE upgrades (`pnpm audit`). |
| **Elevation of Privilege** | Worker/Contractor calling admin routes or acting on another worker's ID | `requireAdmin` enforces admin role whitelist; `/workers/me/location-preferences`, `/attendance/*`, and `/safety/sos/trigger` reject mismatched `workerId` with `403`. | Full RBAC coverage audit should be repeated when migrating routes to PostgreSQL/Prisma services. |
