# Kaam Setu (काम सेतु) — Staging Deployment Execution Guide

**Document Purpose:** Standard operating procedure for building, verifying, and testing the Kaam Setu staging environment.

---

## 1. Local Staging Simulation Execution

To simulate the exact cloud staging multi-container topology locally:

```bash
# 1. Build and start all services in staging mode
docker compose -f docker-compose.staging.yml up --build -d

# 2. Verify all 5 containers are running and healthy
docker compose -f docker-compose.staging.yml ps

# Expected output:
# kaamsetu_staging_postgres   healthy   0.0.0.0:5432->5432/tcp
# kaamsetu_staging_redis      healthy   0.0.0.0:6379->6379/tcp
# kaamsetu_staging_api        healthy   0.0.0.0:4000->4000/tcp
# kaamsetu_staging_ai_engine  healthy   0.0.0.0:8000->8000/tcp
# kaamsetu_staging_web        healthy   0.0.0.0:3000->3000/tcp
```

---

## 2. Automated Staging Smoke Tests

Once containers are active, execute the smoke test suite:

```bash
# Verify API Health
curl -s http://localhost:4000/health | grep '"status":"healthy"'

# Verify AI Matching Engine
curl -s http://localhost:8000/health | grep '"status":"healthy"'

# Verify Next.js Web Frontend
curl -s -I http://localhost:3000/ | grep '200 OK'
```

---

## 3. Teardown Procedure

```bash
# Stop staging containers and preserve data volumes
docker compose -f docker-compose.staging.yml down

# Complete wipeout of staging test volumes (if resetting)
docker compose -f docker-compose.staging.yml down -v
```
