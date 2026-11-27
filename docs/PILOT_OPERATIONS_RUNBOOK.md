# Kaam Setu (काम सेतु) — Pilot Operations Runbook & Daily Checklist

**Audience:** Field Operations Manager, Lead Engineers, Field Coordinators  
**Pilot Base:** Koramangala Ward Office & Local Community Center  

---

## 1. Daily Morning Pre-Shift Checklist (07:30 – 08:30 IST)

1. **Verify Infrastructure Health:**
   ```bash
   curl -s http://localhost:4000/health | grep '"status":"healthy"'
   ```
2. **Review Open Support Tickets:** Check `COM-006` customer support queue for any unresolved check-in disputes from the previous evening.
3. **Field Coordinator Briefing:** Distribute clean Android test devices to assisted participants; ensure battery is charged to at least 80%.

---

## 2. Real-Time Shift Monitoring (08:30 – 17:30 IST)

1. **Control Tower Inspection:** Open `GET /api/v1/organizations/:id/control-tower` to observe en-route worker breadcrumbs and arrival confirmations.
2. **Geofence Arrival Assistance:** If a worker's GPS is degraded (>120m accuracy) due to high-rise building reflection, guide supervisor to use the manual confirmation fallback code.
3. **Break Tracking:** Verify break duration pauses are correctly logged without deducting entitled statutory breaks.

---

## 3. Evening Wrap-Up & Ledger Reconciliation (17:30 – 19:00 IST)

1. **Digital Timesheet Approvals:** Review employer approvals; ensure overtime is computed at 1.5x integer paise.
2. **Participant Survey Collection:** Field coordinator conducts oral 5-minute debrief using `docs/research/WORKER_SURVEY.md`.
3. **Database Backup Verification:** Trigger daily logical backup snapshot to ensure day's records are preserved.
