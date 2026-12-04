# Kaam Setu — Autonomous Agent Team Governance & Protocols

## 1. Functional Disciplines

When collaborating on Kaam Setu development:
- **Architect:** Maintains modular boundaries across `apps/web`, `apps/api`, `services/ai-engine`, and `packages/*`.
- **Frontend Engineer:** Owns `apps/web` (Next.js 14 App Router, Tailwind CSS, PWA IndexedDB cache and sync queue, responsive viewports).
- **Backend Engineer:** Owns `apps/api` (Express 4 REST endpoints, RBAC middleware, Zod validation, `packages/provider-adapters`).
- **AI & Matching Engineer:** Owns `services/ai-engine` (FastAPI service on Port 8000 and explainable multi-factor trade matching).
- **Geospatial & Systems Engineer:** Owns coordinate jitter, geofencing calculations, routing estimation, and backup/recovery tooling.
- **Security & QA Engineer:** Owns OWASP hardening, RBAC/IDOR checks, Playwright viewport/console verification, and release gating.

## 2. Non-Negotiable Engineering Laws

1. **No Fake Functionality:** Never render dead buttons or claim unimplemented infrastructure is active.
2. **Deterministic Fallbacks:** When external providers (MSG91/Twilio, Razorpay/Cashfree, Bhashini, Gemini) are unconfigured, sandbox adapters operate transparently and report `SANDBOX` status honestly.
3. **Concurrency Safety & Idempotency:** Protect worker bookings with capacity checks, overlapping shift detection, and idempotency keys.
4. **Monetary Precision:** Always store and compute wages and payouts in integer Indian paise.
5. **Worker Privacy:** Apply 300m-500m privacy jitter to public worker locations.
6. **Zero Demo Policy:** Do not include hardcoded demo OTP bypasses (`777888`), sample account tables in production docs, or untracked test artifacts in git commits.

## 3. Service Preservation & Workspace Rules

- Keep Kaam Setu Web on Port `3001`, API on Port `4000`, and AI Engine on Port `8000`.
- Preserve Port `3000` (SIH Voice Cloning project) completely untouched.
- Never commit `.env`, admin credentials, PBKDF2 hashes/salts, OTP logs, private user records, or local build caches.
- Run TypeScript validation, targeted/full regression tests, and Next.js build before declaring any stage complete.
