# Kaam Setu — Local Setup & Execution Guide (Windows)

## 1. Prerequisites
- **Node.js:** v20+ or v26+ (Current verified runtime: `v26.1.0`)
- **pnpm:** v10+ or v12+ (`12.23.0` verified)
- **Python:** v3.11+ (`3.11.9` verified)

## 2. Dependency Installation
```powershell
pnpm install --frozen-lockfile
```

## 3. Starting the Backend API Gateway
```powershell
node apps/api/src/main.ts
```
- Listens on `http://localhost:4000`
- Health check: `http://localhost:4000/api/v1/health`

## 4. Starting the Web Frontend
In a separate terminal:
```powershell
pnpm --filter @shramsetu/web dev
```
- Available at `http://localhost:3001` (Port `3000` is reserved and untouched)

## 5. Starting the Python AI Matching Service
In a separate terminal:
```powershell
cd services/ai-engine
.\.venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000
```
- Available at `http://localhost:8000`
- Health check: `http://localhost:8000/health`

## 6. Running the Automated Regression Test Suite
```powershell
node --test tests/unit/*.test.mjs
```
Runs all 144 unit and integration tests across 31 test suites.
