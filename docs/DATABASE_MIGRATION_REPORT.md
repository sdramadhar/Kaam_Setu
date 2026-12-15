# Kaam Setu — Legacy JSON-to-PostgreSQL Data Migration Report

## 1. Migration Utility

**Script:** `scripts/migrate-json-to-postgres.ts`

Capabilities:
- Creates an isolated pre-migration file backup under `backups/pre-migration-<timestamp>/` (gitignored).
- Supports non-destructive dry-run validation (`--dry-run`) before writing rows.
- Uses idempotent Prisma `upsert` operations across re-runs (preventing duplicate records).
- Enforces **Zero Demo Data Policy**: skips legacy synthetic seed IDs (`usr-ramesh-01`, `emp-vikram-01`, `emp-sneha-03`, `admin-01`, etc.) and synthetic test mobile numbers (`90000*`) unless `--include-legacy-seeds` is explicitly specified.
- Preserves legitimate registered user records and `administrators.json` PBKDF2-HMAC-SHA512 password hashes and salts.

---

## 2. Dry-Run & Live Execution Results

Executed against local PostgreSQL `kaamsetu_db` (`127.0.0.1:5434`):

- **Source Files Evaluated (`packages/database/data/`):**
  - `administrators.json`: `1` administrator record (`SUPERADMIN`)
  - `users.json`: `7` records total -> `1` legitimate user eligible (`Ramadhar Sahu`), `6` skipped (`4` legacy seed rows + `2` temporary test rows)
  - `employer_profiles.json`: `1` eligible profile migrated
  - `worker_profiles.json`: `0` eligible worker profiles (`3` legacy seed rows excluded by default)
  - Canonical `Skill` taxonomy reference catalog: `18` trades upserted (`ELECTRICIAN`, `PLUMBER`, `CARPENTER`, `MASON`, `PAINTER`, `CONSTRUCTION_HELPER`, `WELDER`, `MECHANIC`, `DRIVER`, `HOUSEKEEPING`, `GARDENER`, `SECURITY_WORKER`, `DELIVERY_WORKER`, `COOK`, `AGRICULTURAL_WORKER`, `WAREHOUSE_WORKER`, `GENERAL_LABOUR`, `TECHNICIAN`)
- **Post-Migration PostgreSQL Verification Counts (`kaamsetu_db`):**
  - `Skill`: `18`
  - `AdministratorAccount`: `1`
  - `User`: `1`
  - `EmployerProfile`: `1`
  - `WorkerProfile`: `0`
  - `Job`: `0`
  - `Booking`: `0`

---

## 3. Cutover & Rollback Strategy

- **Authoritative Cutover:** When `DATABASE_URL` (`REQUIRE_POSTGRES=true`) is configured, `apps/api/src/main.ts` verifies Postgres/PostGIS + Redis connectivity before binding Port 4000, and `apps/api/src/app.ts` executes user auth, profile CRUD, discovery, jobs, bookings, attendance, messaging, agreements, SOS incidents, earnings, and admin queries directly against PostgreSQL (`packages/database/src/pg-store.ts`), returning HTTP `503` rather than falling back silently to local JSON files.
- **Rollback:** Stop API services and restore either the pre-migration JSON snapshot (`backups/pre-migration-<timestamp>/`) or a verified PostgreSQL custom dump via `node scripts/pg-backup-restore.mjs --action=restore`.
