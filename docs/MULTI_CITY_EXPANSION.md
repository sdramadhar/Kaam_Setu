# Kaam Setu (काम सेतु) — Multi-City Expansion Framework

**Subsystem:** KaamSetu GeoIntel & Market Expansion Engine  

---

## 1. City Expansion Phasing & State Machine

```
[PLANNED] ──> [RESEARCH] ──> [PILOT] ──> [REVIEW] ──> [ACTIVE]
                                                         │
                                                  (Optional: PAUSED)
```

| City | State | Status | Primary Languages | Operational Radius | Statutory Wage Floor |
| :--- | :--- | :---: | :--- | :---: | :---: |
| **Bengaluru (BLR)** | Karnataka | **ACTIVE** | English, Kannada, Hindi | 25 km | ₹650 / day (65,000 paise) |
| **Mumbai (BOM)** | Maharashtra | **PILOT** | English, Marathi, Hindi | 30 km | ₹700 / day (70,000 paise) |
| **Delhi NCR (DEL)**| Delhi | **PLANNED** | English, Hindi | 35 km | ₹680 / day (68,000 paise) |

---

## 2. Local Market Launch Criteria
A city market may transition from `PILOT` to `ACTIVE` only after:
1. Minimum 100 registered skilled workers across 4 core trades.
2. Verified regional statutory minimum wage floor configured in integer paise.
3. Localized translation strings verified for state official language.
4. Designated field operations coordinator assigned to the regional hub.
