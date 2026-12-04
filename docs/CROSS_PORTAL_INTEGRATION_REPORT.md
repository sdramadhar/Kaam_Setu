# Cross-Portal Integration Report (Stage 9)

Verified against the unified backend API ([apps/api/src/app.ts](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/api/src/app.ts)) via [cross_portal_stage9.test.mjs](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/tests/unit/cross_portal_stage9.test.mjs) and existing Stage 1–8 tests.

## Verified Flows

1. **Unauthorized Access Protection:** Unauthenticated `GET /api/v1/notifications` returns HTTP `401` JSON (not HTML).
2. **Independent Auth Isolation:** Worker and Contractor accounts authenticate independently via OTP challenge & verification returning distinct session JWTs.
3. **Employer -> Marketplace -> Worker Flow:** Employer creates a job (`POST /api/v1/jobs`) with integer paise wage (`90000`), and authenticated Worker discovers active jobs (`GET /api/v1/jobs`).
4. **Zero-Worker-Commission Financial Invariant:** Worker earnings (`GET /api/v1/finos/earnings/me`) consistently report `0.00%` commission and `0` deduction paise.
5. **Centralized Proxy & JSON Safety:** Client calls now route via `/api/v1/...` Next.js proxy with strict content-type JSON validation in [api-client.ts](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/src/lib/api-client.ts).
