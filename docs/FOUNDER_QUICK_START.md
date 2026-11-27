# Kaam Setu (काम सेतु) — Founder Quickstart & Operational Access Guide

**Target Audience:** Startup Founder, CTO, Lead Investors  
**Objective:** Complete hands-on access to the running platform on Windows.

---

## 1. Verified Local Endpoints

- **Web Application Homepage:** [http://localhost:3000](http://localhost:3000)
- **API Gateway Root:** [http://localhost:4000](http://localhost:4000)
- **API Health Probe:** [http://localhost:4000/api/v1/health](http://localhost:4000/api/v1/health)
- **AI Matching Engine Health:** [http://localhost:8000/health](http://localhost:8000/health)
- **LaunchOS State & Checklist:** [http://localhost:4000/api/v1/launchos/status](http://localhost:4000/api/v1/launchos/status)
- **BusinessOS Subscription Plans:** [http://localhost:4000/api/v1/businessos/plans](http://localhost:4000/api/v1/businessos/plans)
- **GrowthOS Multi-City Markets:** [http://localhost:4000/api/v1/growthos/markets](http://localhost:4000/api/v1/growthos/markets)
- **Founder Intelligence Dashboard:** [http://localhost:4000/api/v1/founder/intelligence](http://localhost:4000/api/v1/founder/intelligence)

---

## 2. One-Command Startup & Teardown

To start all services simultaneously in Windows PowerShell:
```powershell
.\scripts\start-local.ps1
```

To stop all services cleanly:
```powershell
.\scripts\stop-local.ps1
```

---

## 3. Pre-Provisioned Synthetic Test Accounts

| Persona / Role | Phone Number | Test Sandbox OTP | Access Scope |
| :--- | :--- | :---: | :--- |
| **Worker (Ramesh Kumar - Mason)** | `9845012345` | `777888` | Worker dashboard, job search, timesheet, skill passport |
| **Employer (Vikram Builders)** | `9845098765` | `777888` | Employer dashboard, worksite creation, job posting, hiring |
| **Contractor (Multi-Site Dispatcher)**| `9845055555` | `777888` | Multi-worker control tower, live tracking, crew builder |
| **Superadmin / Founder** | `9845000000` | `777888` | Full platform oversight, LaunchOS audit, city market activation |
