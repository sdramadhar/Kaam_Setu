# Kaam Setu (काम सेतु) — User Acceptance Test (UAT) Plan

**Objective:** Validate all user personas (Worker, Employer, Contractor, Field Coordinator) against strict user journey scenarios.

---

## 1. Scenario UAT Scripts

### Scenario 1: Daily-Wage Masonry Worker
1. **Onboarding:** Opens PWA -> Selects Hindi -> Inputs mobile -> Receives sandbox OTP (auto-verified) -> Selects Trade "राजमिस्त्री" (Mason) -> Enters daily wage expectation ₹900 (90,000 paise).
2. **Job Search:** Voice search: *"Koramangala me rajmistri ka kaam"* -> Matches 3 nearby postings -> Views Net Take-Home earnings (Offered ₹950 - Bus transit ₹30 = Net ₹920).
3. **Application & Offer:** Taps "Apply" -> Receives employer offer -> Accepts digital agreement.
4. **Journey & Arrival:** Starts journey -> Audio navigation alerts -> Enters worksite perimeter -> Automatic arrival punch.

### Scenario 2: Small Construction Employer / Homeowner
1. **Job Creation:** Posts urgent requirement for 2 Masons at Whitefield worksite -> Defines 08:30–17:00 shift -> Deposits simulated escrow in sandbox.
2. **Review & Hire:** Inspects Ramesh Kumar's Digital Skill Passport (4.8 stars, 3 verified jobs) -> Issues offer.
3. **Live Monitoring:** Observes worker travel ETA in Control Tower -> Confirms work completion -> Approves digital timesheet with 1 hour overtime.
