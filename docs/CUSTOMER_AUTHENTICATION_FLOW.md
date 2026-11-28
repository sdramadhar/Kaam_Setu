# KAAM SETU — CUSTOMER & EMPLOYER AUTHENTICATION FLOW

**Document ID:** `DOC-KS-FLOW-CUSTOMER-001`  
**Date:** November 28, 2026  

---

## 1. Customer / Employer Lifecycle

1. **Access Point:** Customer navigates to `http://localhost:3001/customer/login` or `register`.
2. **Account Creation:**
   - Submits contact person name, company name (optional), mobile number (+91), and account type (`INDIVIDUAL`, `CONTRACTOR`, `ENTERPRISE`).
3. **SMS Verification:**
   - 6-digit OTP dispatched to mobile phone.
   - User verified and role assigned as `EMPLOYER`.
4. **Command Center Access:**
   - Customer enters `http://localhost:3001/customer/dashboard`.
   - Access to worksite dispatching, posting work requirements, real worker discovery, and escrow balances.
5. **Real Work Requirements:**
   - Post work orders with daily wage, trade, and location coordinates.
   - Zero synthetic applicants or fake hires.
