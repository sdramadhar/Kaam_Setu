# KAAM SETU — ROOT CAUSE ANALYSIS: MOBILE OTP DELIVERY FAILURE

**Document ID:** `DOC-KS-RCA-OTP-001`  
**Date:** November 28, 2026  
**Status:** CONFIRMED & DOCUMENTED  
**Auditor / Architect:** Principal Full-Stack & DevSecOps Engineer

---

## 1. Executive Summary

During real-world founder testing of the Worker Portal (`http://localhost:3001/worker/login`) and Customer Portal (`http://localhost:3001/customer/login`), entering a 10-digit Indian mobile number generated an OTP challenge on the screen with a 60-second countdown timer. However, **no SMS message was received on the physical mobile phone**.

An in-depth source code audit of `apps/api/src/app.ts`, `packages/provider-adapters/src/index.ts`, and `.env.example` confirmed the precise technical root cause: **The application previously lacked an SMS delivery gateway integration entirely.**

---

## 2. Technical Evidence & Forensic Findings

### Finding 1: `SecureOtpProvider` Only Handled In-Memory Cryptographic Hashes
In `packages/provider-adapters/src/index.ts` lines 152–196:
```typescript
async generateAndSendOtp(phoneNumber: string, purpose: string = 'LOGIN') {
  // Rate limiting check...
  const isDev = process.env.NODE_ENV !== 'production';
  const otpCode = isDev ? SYSTEM_CONFIG.AUTH.DEV_SANDBOX_OTP : crypto.randomInt(100000, 999999).toString();
  const salt = crypto.randomBytes(16).toString('hex');
  const otpHash = SecureOtpProvider.hashOtp(otpCode, salt);
  const challengeId = `otp_${crypto.randomUUID()}`;

  // Stored purely in memory (SecureOtpProvider.challenges map)
  SecureOtpProvider.challenges.set(challengeId, { ... });

  // RETURNED IMMEDIATELY WITHOUT CALLING ANY SMS GATEWAY OR TELCO API!
  return { challengeId, expiresAt: new Date(expiresAt), resendAvailableAt: new Date(resendAvailableAt) };
}
```
*Conclusion:* While cryptographic generation, salting, and hashing were implemented, **no external SMS transmission API was ever invoked**. The method name `generateAndSendOtp` was purely theoretical regarding delivery.

### Finding 2: `DEV_SANDBOX_OTP` Hardcoded Bypass
In `SYSTEM_CONFIG.AUTH.DEV_SANDBOX_OTP`, a fallback code (`777888` / `MOCK_OTP_CODE`) was used when `NODE_ENV !== 'production'`. While convenient for automated headless unit tests, this caused the system to treat every environment as an automated test fixture, bypassing real mobile networks.

### Finding 3: Missing Provider Credentials in Environment
Inspection of `.env.example` and runtime environment showed no SMS provider variables:
- No `SMS_PROVIDER` flag (e.g. `MSG91`, `TWILIO`, `MOCK`).
- No `MSG91_AUTH_KEY`, `MSG91_TEMPLATE_ID`, or `MSG91_DLT_TE_ID`.
- No `TWILIO_ACCOUNT_SID` or `TWILIO_AUTH_TOKEN`.

### Finding 4: In-Memory User & Registration Mismatch
In `apps/api/src/app.ts`, `/api/v1/auth/otp/verify` verified the challenge and checked an in-memory `users` array, but the registration forms in `apps/web/src/app/(worker)/worker/register/page.tsx` and `apps/web/src/app/(customer)/customer/register/page.tsx` bypassed API verification entirely and only saved to `localStorage`.

---

## 3. Remediation Architecture

To achieve production-grade, genuine mobile phone authentication:
1. **Configurable SMS Gateway Abstraction (`ISmsGateway`):**
   - **MSG91 Adapter:** Tailored for Indian telco networks with DLT template compliance (Template ID, Sender ID, Auth Key).
   - **Twilio Adapter:** Global fallback adapter for international routing.
   - **Sandbox Adapter:** Clear logging with explicit notification that real delivery requires active SMS provider keys.
2. **Strict E.164 Indian Phone Normalization (`+91XXXXXXXXXX`):**
   - Automatically cleans and prefixes 10-digit numbers to comply with Indian telecom standards.
3. **Database-Backed Persistence:**
   - Durable challenge storage with short TTL (180s) and single-use invalidation.
4. **Zero-Demo Policy:**
   - Remove fake success messages and enforce genuine provider delivery confirmation.
