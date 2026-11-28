# KAAM SETU — ADMINISTRATOR DATABASE MIGRATION PLAN

**Document ID:** `DOC-KS-MIG-ADMIN-001`  
**Date:** November 28, 2026  
**Security Classification:** CONFIDENTIAL / STRICT RESTRICTION  

---

## 1. Current State
Administrator credentials and metadata are currently stored in `packages/database/data/administrators.json`.
- Passwords are protected using `PBKDF2-HMAC-SHA512` with 100,000 iterations and a 16-byte random salt.
- No plaintext passwords exist.
- Founder account `founder@kaamsetu.in` is active with role `SUPERADMIN`.

---

## 2. PostgreSQL Schema Migration

A dedicated Prisma model is planned for administrator isolation:
```prisma
model Administrator {
  id             String    @id @default(uuid())
  email          String    @unique
  fullName       String
  role           AdminRole @default(SUPERADMIN)
  salt           String
  passwordHash   String
  mfaEnabled     Boolean   @default(true)
  mfaSecret      String?
  createdAt      DateTime  @default(now())
  updatedAt      DateTime  @updatedAt
  provisionedBy  String?
  lastLoginAt    DateTime?
  failedAttempts Int       @default(0)
  lockedUntil    DateTime?

  @@map("administrators")
}

enum AdminRole {
  SUPERADMIN
  OPS_AUDITOR
  COMPLIANCE_OFFICER
  FINANCE_OFFICER
}
```

---

## 3. Migration Execution Protocol (Non-Destructive)

1. **Pre-Migration Backup:**
   - Copy `packages/database/data/administrators.json` to encrypted cold backup.
2. **Prisma Migration:**
   - Run `pnpm prisma migrate dev --name init_administrator_table`.
3. **ETL Script:**
   - Read JSON file, upsert existing salted hashes into the `administrators` table without re-hashing or altering salts.
4. **Validation:**
   - Verify login with existing credentials before retiring the JSON file.
   - Public administrator registration remains strictly disabled.
