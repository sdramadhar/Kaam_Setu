# ShramSetu AI — Security Architecture & Hardening Standards

**Security Standard:** OWASP Top 10 (2021/2024), Defense-in-Depth, Zero-Trust Architecture  
**Cryptographic Primitives:** AES-256-GCM (Data at Rest), TLS 1.3 (Data in Transit), HMAC-SHA256 (Webhook Signing), Argon2id (Secret Hashing)  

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
   - Maximum 3 OTP requests per phone number per 15-minute window.
   - Global IP rate limiting: Maximum 10 OTP requests per hour per IP.
   - OTP expiration set to strictly 3 minutes (180 seconds).
   - In dev/sandbox environment, synthetic OTP `777888` is activated only when `NODE_ENV !== 'production'`.
2. **Session Tokens:**
   - Authenticated sessions use cryptographically signed JWTs with short expiry (15 minutes for access tokens; 7 days for rolling refresh tokens stored in `HttpOnly`, `SameSite=Strict`, `Secure` cookies).
   - Instant token invalidation via Redis token revocation blacklist upon logout or password/phone reset.

---

## 3. Data Protection & Sensitive Data Handling

1. **Zero Storage of Payment Instruments:** No credit card numbers, CVVs, or bank net-banking passwords ever touch ShramSetu AI servers. All payment flows redirect through PCI-DSS Level 1 certified gateway providers (e.g. Razorpay / Cashfree) via signed payment intent tokens.
2. **PII Minimization & Redaction:** Worker national identity documents (Aadhaar / Voter ID / PAN) submitted for verification are stored in encrypted private S3 buckets with signed expiring URLs (max 10 minutes expiry). Raw Aadhaar numbers are never stored in plaintext; only the masked last 4 digits are retained in accordance with UIDAI regulations.
3. **Audit Trail Immutability:** All security-sensitive actions (role changes, wage disputes, geofence overrides, account suspensions) are logged to the `audit_logs` table with the acting user ID, IP address, user-agent, and before/after state diff.
