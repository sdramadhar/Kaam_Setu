# Kaam Setu (काम सेतु) — Cloud Cost Model & Scaling Economics

**Cloud Provider:** Google Cloud Platform (Primary: `asia-south1` Mumbai)  

---

## 1. Infrastructure Cost Scaling Tiers

| Growth Tier | Active Daily Workers | Managed DB (Postgres 16) | Compute (Cloud Run) | Redis & MemoryStore | Bandwidth & CDN | Total Monthly Cloud Spend |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **Staging / Pilot** | 10–50 | ₹1,450 (Shared) | ₹1,650 (Scale-to-zero)| ₹1,100 | ₹400 | **₹4,600 / month** |
| **Single-City Launch** | 500–1,000 | ₹7,200 (Custom-2) | ₹8,500 (Auto-scale) | ₹4,200 (HA) | ₹2,100 | **₹22,000 / month** |
| **Multi-City Core** | 5,000+ | ₹16,200 (HA 4-vCPU) | ₹24,000 (Pool) | ₹8,400 (Cluster)| ₹6,400 | **₹55,000 / month** |

*Invariant: Paid cloud resources are never created without explicit founder approval.*
