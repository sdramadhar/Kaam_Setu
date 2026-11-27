# Kaam Setu (काम सेतु) — Commercial Launch Readiness Matrix

**Release Target:** Phase 19 Commercial Startup Launch Readiness  
**Evaluation Date:** November 2026  
**Auditor:** Startup CTO & Principal Systems Architect  

---

## 1. Classification Framework

Subsystems are categorized under strict readiness gates:
- **Production Verified (PV):** Tested against persistent data and production build requirements.
- **Staging Verified (SV):** Validated in local multi-container staging stack (`docker-compose.staging.yml`).
- **Local Verified (LV):** Tested in local Node/Express/FastAPI development environment with 100% assertions.
- **Sandbox Only (SO):** Running on isolated local adapters (mock UPI payment order, sandbox SMS).
- **External Integration Required (EIR):** Awaiting live provider credentials (e.g. Razorpay live merchant keys, Gupshup/Airtel DLT SMS routes).
- **Legal Review Required (LRR):** Terms of Service, Privacy Policy, and labour compliance drafts ready for legal counsel review.
- **Founder Approval Required (FAR):** Sensitive operational transitions (e.g. initiating paid cloud hosting, launching in public app stores).
- **Field Validation Required (FVR):** Pending physical walking device test execution by founder team.
- **Blocked (B):** Dependent on non-functional prerequisites.
- **Not Implemented (NI):** Out of scope.

---

## 2. Subsystem Readiness Matrix

| Subsystem / Capability | Classification | Evidence & Test Verification | Remaining Prerequisites |
| :--- | :---: | :--- | :--- |
| **Next.js 14 Web Frontend** | **PV / LV** | Production build passes (`49.7 kB` route JS, PWA manifest) | None |
| **Express Core API Gateway** | **PV / LV** | 150 unit tests passing, decoupled persistence | None |
| **FastAPI AI Matching Engine** | **PV / LV** | Vector similarity scoring, health probe | None |
| **LaunchOS & State Machine** | **LV** | `LCH-001`, `LCH-002` verified in `commercial_launch_os.test.mjs` | None |
| **BusinessOS Subscriptions** | **SO / LV** | `BUS-001`, `BUS-002` verified with 5 plan tiers in integer paise | Live billing gateway activation (FAR) |
| **Feature Entitlement Engine** | **LV** | Active job limits & multi-worksite gates enforced | None |
| **GrowthOS & Multi-City Engine**| **LV** | `GRW-001` verified (BLR active, BOM in research, DEL planned) | City operational teams |
| **Founder Intelligence Dashboard**| **LV** | `GRW-002` verified (MRR, latency, 0% worker fee invariant) | None |
| **Double-Entry Financial Ledger** | **SO / LV** | `FIN-001` through `FIN-007` verified in integer paise | Live bank account & KYC (FAR) |
| **Emergency SOS Safety Shield** | **SO / LV** | Cryptographic session tokens (`sos_...`), test contacts | Real police emergency dispatch agreement (EIR) |
| **Cloud Hosting (GCP Mumbai)** | **FAR / EIR** | Terraform definitions in `infrastructure/terraform/` ready | Founder billing approval |
| **Custom Domain & HTTPS** | **FAR / EIR** | DNS runbook prepared in `docs/DOMAIN_SETUP_GUIDE.md` | Domain purchase & registrar DNS config |
| **Legal & DPDP 2023 Compliance**| **LRR** | Drafts in `docs/PRIVACY_POLICY_DRAFT.md` & `TERMS_OF_SERVICE_DRAFT.md` | Qualified Indian advocate review |
| **Physical Device Validation** | **FVR** | 2-phone walking trial protocol prepared in `docs/PHYSICAL_DEVICE_TEST_GUIDE.md` | Founder execution on 2 phones |

---

## 3. Launch Invariants Statement

- **Worker Freedom:** Free worker access ($0 fee) is permanently guaranteed.
- **Zero Real Money at Risk:** Live payments and real payouts remain strictly disabled until regulatory clearance.
- **DPDP Act Localization:** All cloud infrastructure definitions are pinned to Google Cloud `asia-south1` (Mumbai).
