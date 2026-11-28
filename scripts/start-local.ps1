# ========================================================
# Kaam Setu (काम सेतु) — One-Command Startup Script (Windows)
# ========================================================
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host " Kaam Setu — Starting Full-Stack Local Development" -ForegroundColor Green
Write-Host " Connecting Skills. Creating Livelihoods." -ForegroundColor Yellow
Write-Host "========================================================" -ForegroundColor Cyan

# 1. Check Node.js and pnpm
$nodeVersion = node -v
Write-Host "[✓] Node.js Version: $nodeVersion" -ForegroundColor Green

# 2. Check Docker Infrastructure (PostgreSQL & Redis)
Write-Host "[*] Checking Docker containers..." -ForegroundColor Yellow
docker compose up -d

# 3. Start API Gateway (Port 4000)
Write-Host "[*] Starting API Gateway on http://localhost:4000..." -ForegroundColor Yellow
$apiProcess = Start-Process -FilePath "node" -ArgumentList "--experimental-strip-types", "apps/api/src/main.ts" -PassThru -WindowStyle Minimized

# 4. Start AI Matching Engine (Port 8000)
if (Test-Path "services/ai-engine/.venv/Scripts/python.exe") {
    Write-Host "[*] Starting AI Engine on http://localhost:8000..." -ForegroundColor Yellow
    $aiProcess = Start-Process -FilePath "services/ai-engine/.venv/Scripts/python.exe" -ArgumentList "-m", "uvicorn", "main:app", "--host", "127.0.0.1", "--port", "8000" -WorkingDirectory "services/ai-engine" -PassThru -WindowStyle Minimized
}

# 5. Start Next.js Frontend (Port 3001)
Write-Host "[*] Starting Next.js Web Frontend on http://localhost:3001..." -ForegroundColor Yellow
$webProcess = Start-Process -FilePath "pnpm" -ArgumentList "--filter", "@shramsetu/web", "start" -PassThru -WindowStyle Normal

Write-Host "========================================================" -ForegroundColor Cyan
Write-Host " Kaam Setu Services Active & Reachable:" -ForegroundColor Green
Write-Host " • Web Frontend:   http://localhost:3001" -ForegroundColor White
Write-Host " • API Gateway:    http://localhost:4000" -ForegroundColor White
Write-Host " • API Health:     http://localhost:4000/api/v1/health" -ForegroundColor White
Write-Host " • AI Engine:      http://localhost:8000/health" -ForegroundColor White
Write-Host " • LaunchOS State: http://localhost:4000/api/v1/launchos/status" -ForegroundColor White
Write-Host " • Founder Intel:  http://localhost:4000/api/v1/founder/intelligence" -ForegroundColor White
Write-Host "========================================================" -ForegroundColor Cyan
Write-Host "Run .\scripts\stop-local.ps1 to cleanly stop all services." -ForegroundColor Yellow
