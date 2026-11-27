# Kaam Setu (काम सेतु) — Secrets Management & Key Rotation Architecture

**Auditor:** DevSecOps & Security Architecture Team  
**Compliance Standard:** ISO/IEC 27001, DPDP Act 2023, RBI Cybersecurity Framework  

---

## 1. Secrets Management Hierarchy

Kaam Setu enforces a strict three-tier secret isolation policy:

```
[Tier 1: Cloud Secret Manager (GCP / Vault)]
        │
        ├── Injected at Container Boot via IAM Service Account
        ▼
[Tier 2: Linux Process Environment (Never Committed / Never Logged)]
        │
        ├── Consumed by Backend Config Module (packages/config)
        ▼
[Tier 3: Sanitized Runtime Memory (Redacted in Log Output)]
```

### Invariants:
1. **Zero Secret Leakage:** No API keys, database passwords, or JWT secrets may ever be committed to Git.
2. **Automated Secret Scanning:** GitHub Actions CI includes automated secret scanning using GitGuardian/Trufflehog rules.
3. **Log Masking:** All loggers (`pino`, `console`) must pass data through sanitizer middleware that masks regex patterns for:
   - Phone numbers: `\+91[6-9]\d{9}` -> `+91XXXXX X1234`
   - Tokens / Passwords: `Bearer [A-Za-z0-9_\-\.]+` -> `Bearer [REDACTED]`
   - Bank Account / UPI: `[a-zA-Z0-9.\-_]{2,49}@[a-zA-Z]{2,}` -> `***@upi`

---

## 2. Cryptographic Key Rotation Policy

| Secret / Key Type | Lifetime | Rotation Frequency | Rotation Mechanism | Impact of Compromise |
| :--- | :--- | :--- | :--- | :--- |
| **JWT Access Secret** | Ephemeral (15m expiry) | 90 Days | Dual-Key Overlap (Old + New valid for 24h) | User session hijacking |
| **JWT Refresh Secret** | 7 Days | 90 Days | Database token family invalidation | Offline token minting |
| **Database Credentials** | Persistent | 180 Days | Zero-Downtime IAM User Swapping | Full data exposure |
| **Redis Auth Token** | Persistent | 180 Days | Multi-user ACL update | Cache eviction / rate-limit bypass |
| **Escrow / UPI Hash Key** | 30 Days | Monthly | Payment Gateway Dashboard sync | Webhook forgery |
| **Attendance QR HMAC Key** | 60s dynamic | Daily Master Key | Dynamic counter-based RFC 6238 TOTP | Attendance spoofing |

---

## 3. Incident Response Protocol for Secret Compromise

In the event of an alleged secret exposure:
1. **Revoke:** Immediate revocation of the exposed secret in Cloud Secret Manager / Payment Provider portal.
2. **Invalidate Sessions:** For JWT compromise, trigger `POST /api/v1/auth/sessions/revoke-all` to terminate all active refresh tokens in Redis.
3. **Rotate:** Deploy updated secret version via Terraform or CI/CD workflow.
4. **Audit:** Inspect audit logs (`Cloud Audit Logs` / `pg_stat_activity`) for unauthorized queries in the exposure window.
5. **Post-Mortem:** File Root Cause Analysis (RCA) within 24 hours.
