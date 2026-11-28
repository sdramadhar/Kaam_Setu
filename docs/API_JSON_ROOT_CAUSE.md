# API JSON ROOT CAUSE ANALYSIS & RECOVERY REPORT
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 23 Complete Functional Recovery  

---

## 1. Problem Statement
During founder testing, form submissions on `/worker/login`, `/customer/login`, and `/admin/login` threw the runtime error:
```
Unexpected token '<', "<!DOCTYPE "... is not valid JSON
```
Additionally, `/customer/register` returned HTTP 404 when navigated directly or via links.

---

## 2. Root Cause Analysis

### A. API JSON Error: Missing Proxy / Rewrites
1. In Next.js client components, `fetch('/api/v1/...')` performs a relative network request against the frontend origin (`http://localhost:3001`).
2. Prior to Phase 23, `apps/web/next.config.mjs` lacked a `rewrites()` rule pointing `/api/:path*` to the backend on `http://localhost:4000/api/:path*`.
3. Because no route handler existed at `/app/api/v1/...`, Next.js 14 returned its default App Router `404: This page could not be found` **HTML document** (`<!DOCTYPE html>`).
4. When `res.json()` was invoked on the client, JSON.parse attempted to deserialize HTML into JSON, producing the exact observed runtime syntax error: `Unexpected token '<', "<!DOCTYPE "... is not valid JSON`.

### B. Customer Registration 404
The route `/customer/register` was previously missing from the static compilation manifest due to an unprerendered App Router export. The route was restored with complete account setup fields (Contact Name, Phone, Account Type, and Organization Name).

### C. Express Raw Body Errors
When raw body parser encountered Malformed JSON inputs, Express default error handling emitted HTML stack traces (`<pre>SyntaxError...</pre>`). Added global JSON error-handling middleware ensuring all error responses return `{ error: string, code: string, status: number }` with `Content-Type: application/json`.

---

## 3. Corrective Architecture Implemented

In `apps/web/next.config.mjs`:
```javascript
async rewrites() {
  return [
    {
      source: '/api/:path*',
      destination: 'http://localhost:4000/api/:path*',
    },
  ];
}
```

Now, all client requests (`/api/v1/auth/otp/request`, `/api/v1/auth/otp/verify`, `/api/v1/auth/admin/login`, etc.) seamlessly proxy to the backend API on port 4000, returning valid JSON and proper status codes.
