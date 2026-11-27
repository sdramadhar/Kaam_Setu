# Kaam Setu (काम सेतु) — Backup & Restore Runbook

**Database Engine:** PostgreSQL 16 with PostGIS 3.4  
**Backup Medium:** AES-256 Encrypted Cloud Storage (`gs://kaamsetu-backups-asia-south1`)  
**Target Recovery Point Objective (RPO):** < 15 minutes  
**Target Recovery Time Objective (RTO):** < 30 minutes  

---

## 1. Automated Backup Cadence

1. **Daily Automated Snapshots:** Cloud SQL automated backups take a full snapshot every night at 03:00 IST with 7-day retention.
2. **Point-in-Time Recovery (PITR):** Write-Ahead Logging (WAL) archiving enabled continuously, allowing transaction recovery to any millisecond within the past 7 days.
3. **Weekly Logical Dump:** Every Sunday at 04:00 IST, a logical `pg_dump` with gzip compression and SHA-256 checksumming is written to offsite versioned storage.

---

## 2. Backup Verification Procedure

```bash
# Automated Weekly Verification Command (runs in staging sandbox)
export PGPASSWORD="shramsetu_pass"
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
BACKUP_FILE="/tmp/kaamsetu_dump_${TIMESTAMP}.sql.gz"

# 1. Take compressed logical dump
pg_dump -h localhost -p 5432 -U shramsetu_user -d shramsetu_db --format=custom --compress=9 -f "$BACKUP_FILE"

# 2. Compute SHA-256 checksum
sha256sum "$BACKUP_FILE" > "${BACKUP_FILE}.sha256"

# 3. Verify dump integrity by running dry-run restore to ephemeral test database
createdb -h localhost -p 5432 -U shramsetu_user kaamsetu_restore_verify
pg_restore -h localhost -p 5432 -U shramsetu_user -d kaamsetu_restore_verify --clean --if-exists "$BACKUP_FILE"

# 4. Clean up test database
dropdb -h localhost -p 5432 -U shramsetu_user kaamsetu_restore_verify
```

---

## 3. Step-by-Step Restoration Runbook

### Scenario A: Accidental Data Corruption / Point-In-Time Restoration
1. Identify exact corruption timestamp $T_{incident}$.
2. Navigate to Cloud SQL instance -> **Backups** -> **Restore**.
3. Select Point-in-Time Recovery and set timestamp to $T_{incident} - 60 \text{ seconds}$.
4. Restore to a new instance: `kaamsetu-pg-restored`.
5. Point Cloud Run database secret `DATABASE_URL` to the restored instance hostname.

### Scenario B: Disaster Recovery from Encrypted Storage
1. Provision a fresh PostgreSQL 16 container or VM with PostGIS extension enabled:
   ```sql
   CREATE EXTENSION IF NOT EXISTS postgis;
   ```
2. Download target backup archive and verify SHA-256 signature against metadata log.
3. Restore database schema and data:
   ```bash
   pg_restore -v --clean --no-owner --dbname=shramsetu_db "$BACKUP_FILE"
   ```
4. Run validation queries:
   ```sql
   SELECT count(*) FROM "Worker";
   SELECT count(*) FROM "Job";
   SELECT count(*) FROM "FinancialLedger";
   ```
