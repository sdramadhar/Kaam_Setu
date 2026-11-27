# Kaam Setu (काम सेतु) — Cloud Cost & FinOps Model

**Currency:** Indian Rupees (INR ₹) & USD ($1 USD ≈ ₹83.50)  
**Period:** Staging vs. Production MVP (Pilot Cohort: 500 Daily Active Workers)  

---

## 1. Cloud Infrastructure Budget Breakdown (GCP `asia-south1` Mumbai)

### 1.1 Staging Environment (Cost-Optimized Scale-to-Zero)

| Component | Specification | Quantity | Estimated Cost (INR/Mo) | Estimated Cost (USD/Mo) |
| :--- | :--- | :--- | :--- | :--- |
| **Frontend Web** (Cloud Run) | 1 vCPU, 1 GB RAM (Scale 0-2) | Pay-per-use (~100k reqs) | ₹420 | $5.00 |
| **API Gateway** (Cloud Run) | 1 vCPU, 1 GB RAM (Scale 0-3) | Pay-per-use (~250k reqs) | ₹680 | $8.15 |
| **AI Engine** (Cloud Run) | 1 vCPU, 2 GB RAM (Scale 0-2) | Pay-per-use (~50k reqs) | ₹550 | $6.60 |
| **Database** (Cloud SQL) | `db-f1-micro` / `db-g1-small` (10 GB SSD) | 1 instance (Shared core) | ₹1,450 | $17.35 |
| **Redis** (MemoryStore) | 1 GB Basic Tier | 1 instance | ₹1,100 | $13.15 |
| **Cloud Storage** (Backups) | Standard Storage (20 GB) | Regional Mumbai | ₹50 | $0.60 |
| **Egress & DNS** (Cloud DNS) | 50 GB egress + 1 Zone | Standard network tier | ₹350 | $4.20 |
| **Total Staging Estimate** | | | **₹4,600 / month** | **~$55.05 / month** |

---

### 1.2 Production Pilot Environment (500 Workers, High Availability)

| Component | Specification | Quantity | Estimated Cost (INR/Mo) | Estimated Cost (USD/Mo) |
| :--- | :--- | :--- | :--- | :--- |
| **Web Frontend** (Cloud Run) | 2 vCPU, 2 GB RAM (Min 1, Max 10) | Auto-scaling pool | ₹2,800 | $33.50 |
| **Core API Gateway** (Cloud Run) | 2 vCPU, 4 GB RAM (Min 2, Max 15) | Multi-zone pool | ₹5,500 | $65.85 |
| **AI Matching Engine** | 2 vCPU, 4 GB RAM (Min 1, Max 5) | Auto-scaling pool | ₹3,800 | $45.50 |
| **Cloud SQL PostgreSQL** | `db-custom-2-7680` (2 vCPU, 7.5 GB RAM, 50 GB SSD, HA Multi-AZ) | 1 HA Pair | ₹16,200 | $194.00 |
| **Cloud Memorystore Redis** | Standard HA (1 GB, Automatic Failover) | 1 HA Pair | ₹4,200 | $50.30 |
| **Cloud Armor & CDN** | WAF security rules + Edge caching | Global Anycast | ₹3,500 | $41.90 |
| **Cloud Storage & Backups** | 200 GB Versioned + PITR backups | Multi-regional India | ₹450 | $5.40 |
| **Total Production Estimate** | | | **₹36,450 / month** | **~$436.50 / month** |

---

## 2. FinOps Safeguards & Budget Enforcement

1. **GCP Budget Alerts:**
   - Soft alerts configured at **50% (₹2,300)** and **80% (₹3,680)** of the staging budget.
   - Hard alert at **100% (₹4,600)** triggering Cloud Pub/Sub webhook notification to the DevSecOps on-call lead.
2. **Automated Scale-to-Zero:**
   - Staging instances scale down to 0 instances when idle for more than 15 minutes.
3. **No Unapproved Paid Provisioning:**
   - All external infrastructure provisioning requires explicit founder authorization.
