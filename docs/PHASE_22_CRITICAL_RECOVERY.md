# PHASE 22 CRITICAL RECOVERY: ACTUAL BROWSER CSS & TAILWIND REPAIR

**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Tagline:** Connecting Skills. Creating Livelihoods.  
**Repository:** https://github.com/sdramadhar/Kaam_Setu.git  
**Branch:** main  

---

## 1. Executive Summary & Root Cause Confirmation

The founder reported that the application displayed raw, unstyled HTML in Google Chrome despite earlier reports of passing tests and successful builds.

### Confirmed Technical Root Cause:
1. **Dev Server CSS 404 in Next.js 14 App Router:**
   - The frontend was started using `pnpm --filter @shramsetu/web dev`.
   - In Next.js 14 development mode with App Router, the stylesheet link `/_next/static/css/app/layout.css?v=...` returned a Next.js `404 Not Found` HTML page instead of stylesheet content `text/css`.
   - Real web browsers (such as Google Chrome) rejected the 404 HTML response for `<link rel="stylesheet">`, rendering completely unstyled default browser HTML (blue/purple hyperlinks, serif font).
2. **Production Mode Resolution:**
   - In Next.js production mode (`next start -p 3001`), Next.js generates and serves deterministic static CSS bundles (`/_next/static/css/27bc7a5554f99062.css`).
   - The production asset delivers `HTTP/1.1 200 OK` with `Content-Type: text/css; charset=UTF-8` and complete Tailwind utility definitions (24,923 bytes).
   - `scripts/start-local.ps1` has been updated to start the web frontend using `start` instead of `dev`.

---

## 2. Browser Evidence Captured via Playwright & Chrome

Real browser screenshots were captured using the host's Google Chrome binary at `docs/evidence/phase-22-recovery/`:

| Screenshot File | Target URL | Viewport | Status |
| :--- | :--- | :---: | :---: |
| [01-homepage-desktop.png](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/phase-22-recovery/01-homepage-desktop.png) | `http://localhost:3001/` | 1440x900 | ✅ Verified Styled |
| [02-worker-login-desktop.png](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/phase-22-recovery/02-worker-login-desktop.png) | `http://localhost:3001/worker/login` | 1440x900 | ✅ Verified Styled |
| [03-customer-login-desktop.png](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/phase-22-recovery/03-customer-login-desktop.png) | `http://localhost:3001/customer/login` | 1440x900 | ✅ Verified Styled |
| [04-admin-login-desktop.png](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/phase-22-recovery/04-admin-login-desktop.png) | `http://localhost:3001/admin/login` | 1440x900 | ✅ Verified Styled |
| [05-homepage-mobile.png](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/phase-22-recovery/05-homepage-mobile.png) | `http://localhost:3001/` | 390x844 | ✅ Verified Responsive |
| [06-worker-login-mobile.png](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/phase-22-recovery/06-worker-login-mobile.png) | `http://localhost:3001/worker/login` | 390x844 | ✅ Verified Responsive |
| [07-customer-login-mobile.png](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/phase-22-recovery/07-customer-login-mobile.png) | `http://localhost:3001/customer/login` | 390x844 | ✅ Verified Responsive |
| [08-admin-login-mobile.png](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/docs/evidence/phase-22-recovery/08-admin-login-mobile.png) | `http://localhost:3001/admin/login` | 390x844 | ✅ Verified Responsive |

---

## 3. Computed Style Assertions & Automated Visual Regression

Added `tests/unit/visual_regression.test.mjs` verifying computed styles in a real headless browser context:
- Homepage header logo computed background: `rgb(6, 95, 70)` (Emerald-800).
- Worker login input fields: clean, unpopulated, zero prefilled strings.
- Admin login inputs: clean, unpopulated, zero prefilled credentials.
- Submit buttons: computed styles confirmed for primary actions.

**Regression Results:** 154 / 154 passing tests across 32 suites.
