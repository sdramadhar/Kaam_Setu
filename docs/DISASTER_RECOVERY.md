# Kaam Setu (काम सेतु) — Disaster Recovery & Business Continuity Plan

**Severity Tiers:** P1 (System Down / Financial Data Risk), P2 (Degraded Performance / Multi-Worker Match Slowdown)  
**Target RPO:** 15 Minutes | **Target RTO:** 30 Minutes  

---

## 1. Threat Scenarios & High-Availability Safeguards

| Threat Scenario | Impact Level | Primary Mitigation | Recovery Strategy |
| :--- | :--- | :--- | :--- |
| **Zone Outage (GCP asia-south1-a)** | Moderate | Multi-Zone Cloud Run & Multi-AZ Cloud SQL | Automated failover to standby replica in `asia-south1-b` within 60 seconds |
| **Regional Cloud Outage (asia-south1)** | Critical | Cross-Region Standby in `asia-south2` (Delhi) | Update Cloud DNS Anycast records to route traffic to Delhi standby cluster (< 15 mins) |
| **Ransomware / Database Wipeout** | Catastrophic | Read-Only IAM Buckets with Object Versioning & Object Hold | Restore latest clean WAL dump to new isolated database instance |
| **Redis Cache Eviction / Failure** | Low (Performance) | Stateless API design with DB fallback | API switches to direct DB queries while MemoryStore automatically recreates node |

---

## 2. Emergency Operational Roles (Four-Eyes Governance)

1. **Incident Commander (CTO):** Declares disaster state, authorizes DNS failover, coordinates customer messaging.
2. **Database Reliability Lead (DBA):** Manages point-in-time recovery and cryptographic data verification.
3. **Communications Lead:** Updates status page (`status.kaamsetu.in`) and informs employer/worker hotlines.
4. **Security Auditor:** Conducts post-incident forensic log examination.
