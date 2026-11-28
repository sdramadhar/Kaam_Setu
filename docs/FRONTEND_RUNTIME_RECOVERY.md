# FRONTEND RUNTIME RECOVERY RUNBOOK
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 22 Recovery  

---

## 1. Running the Verified Frontend on Port 3001

To ensure stylesheets load deterministically in Google Chrome:

```powershell
# 1. Build the production assets
pnpm --filter @shramsetu/web build

# 2. Run the production server on Port 3001
pnpm --filter @shramsetu/web start
```

Or start the full local stack via:
```powershell
.\scripts\start-local.ps1
```

---

## 2. Browser Cache Invalidation Instructions

If your local browser still has stale cache from previous sessions:
1. Open Google Chrome.
2. Navigate to `http://localhost:3001`.
3. Press `Ctrl + Shift + R` (Windows) or open Chrome DevTools (`F12`), right-click the Reload button, and select **"Empty Cache and Hard Reload"**.
4. The production stylesheet `/_next/static/css/27bc7a5554f99062.css` will be fetched with `HTTP 200 OK`.
