# Kaam Setu (काम सेतु) — Controlled Community Pilot Plan

**Target Cohort:** Bengaluru Urban Hyperlocal Pilot (Koramangala, HSR Layout, BTM Layout)  
**Objective:** Validate real-world worker discovery, fair wage negotiations, GPS navigation, and digital attendance under controlled, safe conditions.

---

## 1. Pilot Rollout Stages

```
[Stage A: Internal Synthetic Testing (Current)]
       │
       ▼
[Stage B: Founder & Team Physical Device Testing (2 Phones, Local Wi-Fi/Hotspot)]
       │
       ▼
[Stage C: Small Consent-Based Community Trial (10 Workers, 3 Employers, 1 Coordinator)]
       │
       ▼
[Stage D: Expanded Controlled Pilot (30–50 Workers, 5–10 Employers, 1 Ward)]
```

### Stage A: Internal Synthetic Verification (Complete)
- 144 unit and integration tests passing.
- Concurrency, double-entry ledger, and geofence hysteresis verified programmatically.

### Stage B: Founder & Team Physical Device Testing (Immediate Next Step)
- Testing with two physical mobile devices (Android / iOS):
  1. Phone A: Worker role (PWA running on Chrome/Safari via local IP).
  2. Phone B: Employer role (Job posting and live journey tracking).
- Walking test along a 500m street path to verify GPS accuracy and arrival punch.

### Stage C: Small Community Trial (Target: 10 Workers, 3 Employers)
- Informed consent protocol (English, Hindi, Kannada).
- Daily stipend / honorarium managed off-platform; platform balances run in sandbox mode.
- Field coordinator presence for assisted onboarding and usability feedback.

### Stage D: Expanded Controlled Pilot (Target: 30–50 Workers, 5–10 Employers)
- Multi-trade coverage: Masonry, Plumbing, Electrical, Painting, Carpentry.
- Hyperlocal boundary restricted to a 5 km radius in South Bengaluru.

---

## 2. Pilot Operating Modes & Backend Enforcement

The backend enforces environment-specific restrictions via `packages/config`:

```typescript
export enum PlatformOperatingMode {
  DEVELOPMENT = "DEVELOPMENT",
  DEMO = "DEMO",
  STAGING = "STAGING",
  COMMUNITY_PILOT = "COMMUNITY_PILOT",
  PRODUCTION = "PRODUCTION"
}
```

### Invariants in `COMMUNITY_PILOT` Mode:
1. **Zero Real Money:** Live payment gateways, payouts, and bank transfers are blocked at the controller level.
2. **Emergency Shield Sandbox:** SOS activations log to the local database and notify test contacts only; dialing `112` or calling external police APIs is strictly inhibited.
3. **Privacy Masking:** All public endpoints mask phone numbers and apply a 300m–500m coordinate jitter.
4. **Research Consent Gate:** Users must explicitly accept the Research & Usability Consent before participating in pilot surveys.
