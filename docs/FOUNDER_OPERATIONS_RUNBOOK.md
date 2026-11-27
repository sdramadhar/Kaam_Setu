# Kaam Setu (काम सेतु) — Founder Operations Runbook

**Audience:** Startup Founder, CTO, Operations Head  
**Routine:** Daily, Weekly, and Monthly Operational Checklists  

---

## 1. Daily Morning Standup (08:00 IST)
1. **System Health Check:**
   - Verify API health: `GET /health` -> `status: "healthy"`
   - Check error rates in Google Cloud Logging / OpenTelemetry dashboard.
2. **Marketplace Liquidity Review:**
   - Inspect open job posts vs. available workers in Bengaluru hub.
   - Address any unfilled urgent jobs using the Smart Crew Builder.
3. **Safety Incident Queue:**
   - Audit `COM-006` customer support tickets and any flagged safety hazards.

---

## 2. Weekly Business Review (Every Monday)
1. **MRR & Subscription Audit:**
   - Verify active employer subscriptions in `KaamSetuBusinessOS`.
   - Reconcile invoice ledger balances against bank statement.
2. **Growth Funnel Inspection:**
   - Review signup channel attribution: Community Referrals vs. Direct PWA Installs.
   - Evaluate week-1 and month-1 worker retention curves.

---

## 3. Monthly Governance & Compliance Review
1. **Security & Key Rotation:** Verify 90-day rotation cadence for JWT secrets and API tokens.
2. **Data Backup Restoration Drill:** Execute logical restore test of PostgreSQL database dump to ephemeral verification instance.
