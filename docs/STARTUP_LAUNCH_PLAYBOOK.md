# Kaam Setu (काम सेतु) — Commercial Startup Launch Playbook

**Operating Subsystem:** KaamSetu LaunchOS  
**Target Milestone:** Commercial Pilot to Initial Single-City Launch (Bengaluru)  

---

## 1. Controlled Launch State Machine

Kaam Setu enforces an irreversible, audited 8-stage launch lifecycle:

```
[DRAFT]
   │
   ▼
[ENGINEERING_READY]  ── (Phase 0–17 complete; 100% test pass rate)
   │
   ▼
[STAGING_READY]      ── (Multi-stage Docker containers build clean)
   │
   ▼
[PILOT_READY]        ── (Consent protocols & privacy jitter active)
   │
   ▼
[PILOT_VALIDATED]    ── (Stage B founder 2-phone walking trial completed)
   │
   ▼
[COMMERCIAL_REVIEW]  ── (Legal terms, DPDP notice, GST tax structure reviewed)
   │
   ▼
[APPROVED_FOR_LAUNCH]── (Founder & CTO Four-Eyes cryptographic sign-off)
   │
   ▼
[LIVE]               ── (Single-city production traffic active in Bengaluru)
```

Emergency states supported: `PAUSED`, `ROLLBACK_REQUIRED`, `SUSPENDED`.

---

## 2. Production Go/No-Go Acceptance Gates

Before transitioning to `APPROVED_FOR_LAUNCH`:
1. **Security Gate:** Zero P0/P1 vulnerabilities; all container users non-root (`1001`).
2. **Financial Gate:** Integer minor units (paise) strictly verified; double-entry ledger journals balanced to 0 paise discrepancy.
3. **Privacy Gate:** Mandatory 300m–500m coordinate jitter verified on all public discovery endpoints.
4. **Operations Gate:** Physical 2-phone walking trial verified with geofence arrival punch.
5. **Legal Gate:** Draft Terms of Service and Privacy Policy reviewed by Indian legal counsel.
