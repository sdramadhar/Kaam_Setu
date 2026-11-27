# Kaam Setu (काम सेतु) — Founder Manual Testing Runbook

**Test Goal:** Verify the complete employment lifecycle from worker onboarding to job booking and timesheet settlement.

---

## 1. Step-by-Step Test Procedure

### Step 1: Worker Onboarding & Job Discovery
1. Open [http://localhost:3000](http://localhost:3000) in your browser.
2. Select preferred language (English, हिन्दी, or ಕನ್ನಡ).
3. Log in with worker phone `9845012345` and OTP `777888`.
4. Inspect the Worker Dashboard: view trade skills (Masonry), daily wage expectation, and nearby jobs within 10 km.
5. Notice the **Net Earnings Optimizer**: shows offered wage minus bus transit fare.

### Step 2: Employer Job Posting & Offer
1. Switch to the Employer view on the top navigation.
2. Log in with employer phone `9845098765` and OTP `777888`.
3. Open "Post a Job" -> Fill in title, trade (Masonry), worksite (Whitefield), and daily wage ₹950 (95,000 paise).
4. Review submitted applicant Ramesh Kumar -> Tap "Issue Offer".

### Step 3: Acceptance & Digital Work Agreement
1. Return to the Worker view -> See notification of received offer.
2. Review terms -> Tap "Accept Offer".
3. Verify that an immutable Digital Work Agreement is generated with a cryptographic SHA-256 checksum.

### Step 4: Live Journey Tracking & Arrival
1. Worker taps "Start Journey".
2. Employer opens the **Control Tower** view to observe the en-route status and dynamic ETA.
3. Simulate worksite arrival -> Verify geofence arrival punch within 75m perimeter.

### Step 5: Timesheet & Financial Settlement
1. Employer opens timesheets -> Reviews 8-hour shift + 1 hour overtime.
2. Verify overtime is computed at 1.5x in integer paise.
3. Tap "Approve Timesheet" -> Verify double-entry ledger entry is created with zero balance discrepancy.
