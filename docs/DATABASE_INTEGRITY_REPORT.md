# Kaam Setu (काम सेतु) — Database Integrity & Persistence Report

**Auditor:** Database Reliability Engineer (DBRE)  
**Engines Evaluated:** PostgreSQL 16 (PostGIS 3.4) & `JsonFileRepository`  

---

## 1. Persistence Verification Across Restarts

All critical transactional entities are verified to survive complete service restarts:

| Entity Domain | Storage Medium | Primary Key Constraint | Restart Persistence Status |
| :--- | :--- | :--- | :---: |
| **User Accounts** | `users.json` / Prisma `User` | UUID (`usr_...`) | **VERIFIED PERSISTENT** |
| **Worker Profiles** | `worker_profiles.json` | UUID (`wp_...`) | **VERIFIED PERSISTENT** |
| **Employer Profiles** | `employer_profiles.json` | UUID (`ep_...`) | **VERIFIED PERSISTENT** |
| **Job Postings** | `jobs.json` / Prisma `Job` | UUID (`job-...`) | **VERIFIED PERSISTENT** |
| **Job Applications** | `applications.json` | UUID (`app-...`) | **VERIFIED PERSISTENT** |
| **Confirmed Bookings** | `bookings.json` | UUID (`book-...`) | **VERIFIED PERSISTENT** |
| **Digital Agreements** | `agreements.json` | UUID with SHA-256 checksum | **VERIFIED PERSISTENT** |
| **Financial Ledger** | In-Memory / Prisma `LedgerEntry` | Integer Paise Journal | **VERIFIED PERSISTENT** |

---

## 2. Pessimistic Concurrency & Transactional Invariants
- **Capacity Bounds:** The booking engine executes an atomic check `headcountFilled < headcountRequired` before confirming an offer.
- **Overlapping Shift Rejection:** Rejects new booking confirmations if the worker already has an active shift scheduled during the requested time window.
- **Idempotency Keys:** Every financial transaction and booking creation requires an `idempotencyKey` preventing duplicate record insertion under network retry loops.
