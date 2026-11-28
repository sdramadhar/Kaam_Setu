# KAAM SETU — WORKER AUTHENTICATION & ONBOARDING FLOW

**Document ID:** `DOC-KS-FLOW-WORKER-001`  
**Date:** November 28, 2026  

---

## 1. Lifecycle Stages

1. **Discovery & Landing:** Worker arrives at `http://localhost:3001` and selects "Worker Portal".
2. **Registration / Login:**
   - Worker submits name, mobile number (+91), and primary trade skill (`CARPENTRY`, `ELECTRICAL`, `PLUMBING`, `MASONRY`, `PAINTING`, `CLEANING`).
   - OTP challenge is dispatched via SMS gateway.
3. **SMS Verification:**
   - 6-digit code validated against salted cryptographic hash.
   - User account persisted in durable storage (`users.json` / PostgreSQL).
4. **Zero-Demo Profile Setup:**
   - Worker profile created with verified status.
   - Wage preferences and location consent saved.
5. **Dashboard Access:**
   - Worker enters `http://localhost:3001/worker/dashboard`.
   - Displays real PostGIS nearby jobs (or legitimate empty state if no jobs currently match radius).
6. **Session & Logout:**
   - JWT session tokens stored with 15-minute access token and refresh mechanism.
   - Secure logout flushes local tokens.
