# Kaam Setu — Security Architecture & Hardening Standards

**Security Standard:** OWASP Top 10 (2021/2024), Defense-in-Depth  
**Actual Cryptographic Primitives:** PBKDF2-HMAC-SHA512 (Admin password hashing, 100k iterations, timingSafeEqual), SHA-256 salted OTP challenges, SHA-256 hashed server-tracked bearer session tokens (`SecureSessionManager`)  

---

## 1. Security Defense Layers

```mermaid
graph TD
    A["Edge Gateway / Cloudflare WAF (DDoS Mitigation & Rate Limiting)"] --> B["TLS 1.3 Termination & CSP Header Enforcement"]
    B --> C["Strict Reverse Proxy (Nginx) with HTTP Request Size Limits"]
    C --> D["NestJS API Guard Layer (JWT & Scope RBAC Authorization)"]
    D --> E["Zod / Pydantic Input Validation Pipes (Anti-Injection)"]
    E --> F["Parameterized ORM (Prisma & Prepared Statements)"]
    F --> G["Encrypted Database Storage (PostgreSQL pgcrypto & AES-256)"]
```

---

## 2. Authentication & Session Hardening

1. **OTP Rate Limiting & Abuse Prevention:**
   - OTP requests rate-limited in `SecureOtpProvider` with 60s resend cooldown and max 5 verification attempts per challenge.
   - OTP expiration set to strictly 3 minutes (180 seconds).
   - Static bypass OTP codes (e.g., `777888`) are disabled; sandbox mode prints dynamic cryptographically generated 6-digit single-use codes to server console logs only.
2. **Session Tokens & RBAC:**
   - Authenticated sessions use SHA-256 hashed opaque access tokens (`kat_*`) tracked against active server sessions in `SecureSessionManager` (with refresh rotation + reuse detection).
   - Every `/api/v1/admin/*` endpoint enforces `authenticate` + `requireAdmin`, and worker/employer endpoints enforce participant/IDOR ownership checks (`403`).

---

## 3. Data Protection & Sensitive Data Handling

1. **Zero Storage of Payment Instruments:** No credit card numbers, CVVs, or bank net-banking passwords ever touch ShramSetu AI servers. All payment flows redirect through PCI-DSS Level 1 certified gateway providers (e.g. Razorpay / Cashfree) via signed payment intent tokens.
2. **PII Minimization & Redaction:** Worker national identity documents (Aadhaar / Voter ID / PAN) submitted for verification are stored in encrypted private S3 buckets with signed expiring URLs (max 10 minutes expiry). Raw Aadhaar numbers are never stored in plaintext; only the masked last 4 digits are retained in accordance with UIDAI regulations.
3. **Audit Trail Immutability:** All security-sensitive actions (role changes, wage disputes, geofence overrides, account suspensions) are logged to the `audit_logs` table with the acting user ID, IP address, user-agent, and before/after state diff.
