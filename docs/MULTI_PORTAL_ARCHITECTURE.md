# MULTI-PORTAL ARCHITECTURE SPECIFICATION
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 21 Real Product Transformation  
**Release:** Zero-Demo Production Platform  

---

## 1. Executive Summary

Prior to Phase 21, the Kaam Setu web interface existed as an all-in-one engineering demonstration dashboard where modules from every domain were displayed together. 

Phase 21 establishes a true **Multi-Portal Architecture** with discrete entry points, dedicated UX layouts, and server-side RBAC token verification:

1. **Public Information Portal** (`/`, `/about`, `/how-it-works`, `/services`, `/privacy`, `/terms`)
2. **Worker Portal** (`/worker/login`, `/worker/register`, `/worker/onboarding`, `/worker/dashboard`)
3. **Customer / Employer Portal** (`/customer/login`, `/customer/register`, `/customer/onboarding`, `/customer/dashboard`)
4. **Administrator Command Center** (`/admin/login`, `/admin/dashboard`)

---

## 2. Port and Host Allocation

| Service | Port | Description |
| :--- | :--- | :--- |
| **Frontend Web App** | `3001` | Next.js 14 App Router, mobile-first responsive PWA |
| **Backend REST API** | `4000` | Express/TypeScript domain monolith |
| **AI Matching Engine** | `8000` | FastAPI / PyTorch semantic search & Rozgar Copilot |
| **PostgreSQL / PostGIS** | `5432` | Spatial database with row-level locks |

> **Note on Port 3001:** Port 3000 is intentionally reserved for the host system's pre-existing SIH voice-cloning service. Kaam Setu web is permanently assigned to port `3001`.

---

## 3. Route Hierarchy & RBAC Enforcement

```
apps/web/src/app/
├── (public)/
│   ├── page.tsx               # Public marketing landing page
│   ├── about/page.tsx         # Mission, problem statement, principles
│   ├── how-it-works/page.tsx  # Step-by-step worker and employer flows
│   ├── services/page.tsx      # Trade category details and market rates
│   ├── privacy/page.tsx       # Geoprivacy policy and data protection
│   └── terms/page.tsx         # Zero-commission invariants and terms
├── (worker)/
│   ├── worker/login/page.tsx  # Low-friction mobile OTP entry
│   ├── worker/register/page.tsx # Free registration with trade specialty
│   └── worker/dashboard/page.tsx # Mobile bottom nav, jobs, earnings, QR
├── (customer)/
│   ├── customer/login/page.tsx # Mobile / email auth
│   ├── customer/register/page.tsx # Contractor / individual setup
│   └── customer/dashboard/page.tsx # Post demands, view live transit
└── (admin)/
    ├── admin/login/page.tsx    # Secure administrative credentials
    └── admin/dashboard/page.tsx # Founder governance, FinOS, LaunchOS
```
