# Kaam Setu (काम सेतु) — Continuous Integration & Continuous Delivery Guide

**Pipeline Architecture:** GitHub Actions  
**Target Environments:** Staging (Automated on `main`), Production (Gated with Founder Approval)  

---

## 1. Pipeline Topology & Stages

```
[Git Push to main]
       │
       ▼
[Stage 1: Pre-Flight Lint & Typecheck]
       │
       ▼
[Stage 2: Full Test Suite Execution (144+ tests, 31 suites)]
       │
       ▼
[Stage 3: Next.js Prerender & Production Bundle Generation]
       │
       ▼
[Stage 4: Multi-Stage Docker Container Builds (Web, API, AI-Engine)]
       │
       ▼
[Stage 5: Deployment Verification & Health Probe Assertions]
```

---

## 2. CI/CD Invariants & Security Gates

1. **Non-Negotiable Test Gate:** Zero deployments are permitted if even a single unit or integration test fails, is cancelled, or is skipped.
2. **Container Non-Root Mandate:** Dockerfiles must run under dedicated unprivileged users (`nextjs:1001`, `kaamsetu:1001`, `appuser:1001`).
3. **Four-Eyes Production Gate:** Production releases cannot be triggered automatically by Git push. They require manual dispatch and dual approval (`LAUNCH-004`).
4. **Secretless CI:** GitHub Actions workflows use OpenID Connect (OIDC) Workload Identity Federation to authenticate with GCP, avoiding long-lived service account keys in repository secrets.
