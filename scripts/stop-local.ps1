# ========================================================
# Kaam Setu (काम सेतु) — Graceful Stop Script (Windows)
# ========================================================
Write-Host "Stopping Kaam Setu services..." -ForegroundColor Yellow

# Kill node instances running Kaam Setu
Get-Process -Name "node" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*apps/api*" -or $_.CommandLine -like "*next*" } | Stop-Process -Force

# Kill uvicorn python instances
Get-Process -Name "python" -ErrorAction SilentlyContinue | Where-Object { $_.CommandLine -like "*uvicorn*" } | Stop-Process -Force

Write-Host "[✓] All Kaam Setu application processes stopped cleanly." -ForegroundColor Green
