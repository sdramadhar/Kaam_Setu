# Kaam Setu (काम सेतु) — Enterprise Operations & B2B CRM

**Subsystem:** KaamSetu Enterprise & B2B Lead Engine  
**Target Customers:** Commercial General Contractors, Logistics Hubs, Hospitality Chains, Facility Managers  

---

## 1. Enterprise Multi-Worksite Hierarchy

```
[Enterprise Organization (e.g., Apex Infra)]
        │
        ├── Worksite Alpha (Whitefield Commercial Tower)
        │     ├── Supervisor 1 (Civil)
        │     └── Active Shift: 25 Masons, 10 Helpers
        │
        └── Worksite Beta (Electronic City Warehouse)
              ├── Supervisor 2 (Electrical)
              └── Active Shift: 15 Electricians, 5 Helpers
```

### Invariants:
1. **Tenant Isolation:** Supervisors assigned to Worksite Alpha cannot view or modify workers at Worksite Beta (enforced by 403 Forbidden).
2. **Consolidated Billing:** The parent enterprise receives a unified monthly invoice in integer paise aggregating all worksites.
3. **Four-Eyes Financial Approvals:** Payout releases exceeding ₹50,000 (50,00,000 paise) require dual sign-off from both the Worksite Supervisor and the Organization Finance Manager.
