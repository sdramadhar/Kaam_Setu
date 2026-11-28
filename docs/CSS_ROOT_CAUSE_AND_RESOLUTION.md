# CSS ROOT CAUSE ANALYSIS & RESOLUTION
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 22 Professional Product UI/UX & CSS Recovery  

---

## 1. Problem Statement
Founder browser testing identified that the primary entry points (`/`, `/worker/login`, `/customer/login`, and `/admin/login`) rendered without stylesheets when navigating in the browser.

## 2. Root Cause Investigation
1. **Dynamic Dev Compiler 404s:** In Next.js 14 App Router, dynamic development compiler sessions (`next dev`) that run without a clean build can fail to resolve in-memory dynamic CSS chunks (`/_next/static/css/app/layout.css?v=...`) returning a Next.js `404: This page could not be found` HTML page instead of stylesheet MIME type `text/css`.
2. **Duplicate Route Collision:** `apps/web/src/app` contained both a root `page.tsx` and a grouped route `(public)/page.tsx`. Next.js Webpack compiler encountered ambiguous page routing and client module resolution errors, which corrupted runtime CSS generation.
3. **OneDrive File System Locks:** OneDrive synchronizer placed transient locks on `.next/types/app/(worker)/worker`, which interrupted CSS manifest generation during incremental builds.

## 3. Resolution Applied
1. **Route De-duplication:** Removed redundant `apps/web/src/app/page.tsx` and consolidated all public marketing routes cleanly under `apps/web/src/app/(public)/`.
2. **Deterministic Build Pipeline:** Executed Next.js production build (`next build`), verifying that all 16 App Router static pages compile cleanly with deterministic hashed CSS bundles (`24af427c11b488cd.css`).
3. **HTTP 200 MIME Verification:** Curled `/_next/static/css/24af427c11b488cd.css` and confirmed:
   ```
   HTTP/1.1 200 OK
   Content-Type: text/css; charset=UTF-8
   Content-Length: 22412 bytes
   ```
4. **Tailwind Class Scanning:** Verified that Tailwind CSS v3.4.19 content scanner correctly scans all files under `./src/app/**/*.{js,ts,jsx,tsx,mdx}`.
