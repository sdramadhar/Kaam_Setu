# Kaam Setu (काम सेतु) — End-to-End Test & Workflow Validation Report

**Test Suite:** `tests/unit/api_workflow_integration.test.mjs` & `tests/unit/core_engine.test.mjs`  
**Execution Environment:** Node.js 22 Test Runner with Express Test Server  

---

## 1. Verified Complete End-to-End Workflows

1. **Authentication Reality:**
   - Worker inputs Indian mobile `+919845012345` -> Normalizes to `9845012345`.
   - Generates cryptographic salted challenge -> Verifies OTP -> Exchanges for JWT session.
2. **Marketplace Discovery & Concurrency:**
   - Employer posts Masonry job at Whitefield worksite (₹950 / day = 95,000 paise).
   - Worker queries nearby jobs within 10 km -> Receives job with net take-home earnings.
   - Worker applies -> Employer issues offer -> Worker accepts.
   - Pessimistic capacity lock increments `headcountFilled` -> Generates immutable digital work agreement with SHA-256 checksum.
3. **Strict RBAC & Tenant Isolation:**
   - Worker attempts to approve timesheet or access supervisor control tower -> Express middleware returns **403 Forbidden**.
4. **Attendance & Financial Settlement:**
   - Dynamic HMAC-SHA256 QR code verified -> 1.5x overtime computed -> Double-entry ledger balanced with zero floating-point discrepancies.
