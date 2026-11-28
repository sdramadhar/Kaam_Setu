# FOUNDER QUICK START RUNBOOK
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Release:** Phase 22 Verified Production Checkpoint  

---

## 1. Service URLs

- **Public Marketing Website:** [http://localhost:3001](http://localhost:3001)
- **Worker Portal Login:** [http://localhost:3001/worker/login](http://localhost:3001/worker/login)
- **Customer / Employer Portal:** [http://localhost:3001/customer/login](http://localhost:3001/customer/login)
- **Administrator Command Center:** [http://localhost:3001/admin/login](http://localhost:3001/admin/login)
- **Backend API Health:** [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health)
- **AI Matching Engine:** [http://localhost:8000/docs](http://localhost:8000/docs)

---

## 2. Starting Local Services

To start the local stack on Windows:
```powershell
.\scripts\start-local.ps1
```

Or run the web frontend individually:
```powershell
pnpm --filter @shramsetu/web dev
# Accessible at http://localhost:3001
```

---

## 3. Administrative Identity Management

To provision a new administrator identity offline:
```powershell
node --experimental-strip-types scripts/bootstrap-admin.ts
```
Enter your administrator email and custom password. The utility computes a 100,000-iteration PBKDF2 hash and stores it securely in `packages/database/data/administrators.json`.
