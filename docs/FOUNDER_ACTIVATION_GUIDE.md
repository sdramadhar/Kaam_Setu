# Kaam Setu (काम सेतु) — Founder Activation & Quickstart Guide

**Prerequisites:** Node.js 22+, pnpm 9+, Python 3.11+, Docker Desktop (Windows).

---

## 1. Quickstart Commands (Windows PowerShell)

```powershell
# 1. Install Dependencies
pnpm install

# 2. Start PostgreSQL & Redis Infrastructure
docker compose up -d

# 3. Start Core API & Next.js Frontend
pnpm dev

# 4. Access the Application
# Web Frontend: http://localhost:3001  (Port 3000 preserved untouched)
# API Gateway:  http://localhost:4000
# API Health:   http://localhost:4000/api/v1/health
```

---

## 2. Running Local Staging Simulation

```powershell
# Build and start all 5 microservices in isolated staging mode
docker compose -f docker-compose.staging.yml up --build -d

# Verify all containers are healthy
docker compose -f docker-compose.staging.yml ps
```
