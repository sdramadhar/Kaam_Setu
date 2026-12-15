# Kaam Setu — Database Backup, Disaster Recovery & Restore Drill

## 1. Automated Backup & Recovery Tooling

**Script:** `scripts/pg-backup-restore.mjs`

Supported commands:
- **Create Custom-Format Binary Backup:**
  ```bash
  node scripts/pg-backup-restore.mjs --action=backup
  ```
  Outputs timestamped compressed binary archive (`pg_dump -Fc`) into gitignored `backups/`.
- **Restore to Isolated Test Database or Live Target:**
  ```bash
  node scripts/pg-backup-restore.mjs --action=restore --file=backups/<file>.dump --target-db=kaamsetu_restore_test
  ```
  Overwriting `kaamsetu_db` requires explicit `--confirm-overwrite=YES` safety guard.
- **Automated Verification Drill:**
  ```bash
  node scripts/pg-backup-restore.mjs --action=drill
  ```
  Executes `pg_dump -Fc` -> drops & recreates isolated `kaamsetu_restore_test` with `postgis`, `vector`, and `uuid-ossp` -> runs `pg_restore` -> compares schema table count, row counts, and PostGIS GIST index count -> drops `kaamsetu_restore_test` cleanly and deletes temporary drill archive.

---

## 2. Verified Restore Drill Output

Verified against `kaamsetu-postgres` (`127.0.0.1:5434`):
- **Source Database:** `kaamsetu_db`
- **Isolated Target:** `kaamsetu_restore_test`
- **Verified Matching Counts:**
  - Total `public` tables (Prisma models + PostGIS system tables): `112` (`110` Kaam Setu tables)
  - Canonical `Skill` rows: `18`
  - `AdministratorAccount` rows: `1`
  - `User` rows: `1`
  - Spatial `USING gist` indexes restored: `3`
- **Status:** `DRILL_VERIFIED`

---

## 3. Security & Secret Exclusion Policy

- `backups/`, `*.dump`, `*.sql`, `.env`, OTP logs, and private user records are excluded in `.gitignore`.
- Never commit database dumps or pre-migration JSON snapshots to GitHub.
