# Kaam Setu (काम सेतु) — Pilot Incident Response & Escalation Plan

**Severity Classifications:**
- **P0 (Critical / Emergency):** Physical worker safety alert, data breach, or catastrophic service outage.
- **P1 (High):** Marketplace job booking or timesheet calculation failure affecting multiple participants.
- **P2 (Medium):** Individual GPS tracking jitter, localized telemetry drop, or UI rendering glitch.
- **P3 (Low):** Minor cosmetic issue or non-blocking feedback.

---

## 1. Immediate Action Matrix

| Incident Type | Initial Response (< 15 mins) | Escalation Lead | Containment Action |
| :--- | :--- | :--- | :--- |
| **Worker SOS Activation** | Contact worker & emergency contact via phone | Field Operations Lead | Dispatch coordinator to last verified coordinate |
| **Data Leak / Token Compromise** | Revoke all active sessions via JWT revocation | Security Architect | Invalidate token families; inspect access logs |
| **Suspected Job Fraud** | Unpublish job posting immediately | Trust & Safety Officer | Block employer account pending human review |
| **API Outage / Crash** | Inspect container logs; trigger auto-restart | SRE / DevOps Lead | Failover to standby container instance |

---

## 2. Emergency Pilot Pause Mechanism

In the event of an unforeseen severe incident, the CTO or Operations Lead can pause the pilot immediately:
```bash
# Set operating mode to DEMO / MAINTENANCE
curl -X POST http://localhost:4000/api/v1/admin/platform/pause \
  -H "Authorization: Bearer <SUPERADMIN_TOKEN>" \
  -d '{"reason": "Investigating incident #INC-102", "scope": "ALL_PILOT_COHORTS"}'
```
Pausing inhibits new job applications and live tracking while preserving historical timesheets and ledger balances.
