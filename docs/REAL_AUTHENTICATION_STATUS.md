# REAL AUTHENTICATION & RBAC STATUS
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 22  

---

## 1. Authentication Endpoints

```
POST /api/v1/auth/otp/request   -> Dispatches cryptographic OTP challenge (180s expiry, 60s cooldown)
POST /api/v1/auth/otp/verify    -> Validates OTP single-use nonce, issues JWT tokens
POST /api/v1/auth/admin/login   -> Validates PBKDF2-HMAC-SHA512 administrative credentials
POST /api/v1/auth/refresh       -> Rotates refresh token with reuse-detection security
GET  /api/v1/auth/me            -> Returns verified server-side identity & profile
```

## 2. Route Guarding

- **Worker Portal:** Accessible only to users authenticated with `UserRole.WORKER`.
- **Customer Portal:** Accessible only to users authenticated with `UserRole.CUSTOMER` or employer roles.
- **Admin Portal:** Accessible strictly to identities in `administrators.json` with `UserRole.SUPER_ADMIN`.
- **Zero Client Trust:** LocalStorage claims are never trusted for authorization; tokens are verified server-side on every restricted API call.
