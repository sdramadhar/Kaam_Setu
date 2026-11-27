# Kaam Setu (काम सेतु) — Cloud Provider Evaluation

**Document Version:** 1.0.0  
**Target Region:** India (Mumbai / Hyderabad)  
**Evaluation Scope:** Compute, Managed DB, In-Memory Caching, CDN, Network Latency, Regulatory Compliance  

---

## 1. Evaluation Overview

For Kaam Setu, selecting an optimal cloud staging and production architecture requires balancing:
1. **Low Latency Across India:** High-density Tier-1 and Tier-2 mobile workers across Karnataka, Maharashtra, Delhi NCR, and Uttar Pradesh.
2. **PostGIS Compatibility:** First-class support for PostgreSQL 16 with PostGIS 3.4 for hyperlocal spatial dispatch.
3. **Data Localization Compliance:** DPDP Act 2023 mandates that critical personal and biometric/identity data reside within the territory of India.
4. **Predictable FinOps Cost:** Preventing unexpected cloud billing spikes during pilot rollouts.

---

## 2. Head-to-Head Provider Comparison

| Criteria | Google Cloud Platform (GCP) | Amazon Web Services (AWS) | Render / Railway (PaaS) |
| :--- | :--- | :--- | :--- |
| **Primary Region** | `asia-south1` (Mumbai) & `asia-south2` (Delhi) | `ap-south-1` (Mumbai) & `ap-south-2` (Hyderabad) | Oregon / Frankfurt (US/EU default) |
| **Serverless Compute** | Cloud Run (Fast cold starts, scale-to-zero) | AWS ECS Fargate / App Runner | PaaS container instances |
| **Managed PostGIS DB** | Cloud SQL for PostgreSQL 16 | AWS RDS for PostgreSQL 16 | Managed Postgres (limited extension tuning) |
| **Managed Redis** | Cloud Memorystore for Redis 7.2 | Amazon ElastiCache for Redis | Managed Redis addon |
| **Edge & CDN** | Google Cloud CDN (Global Anycast IP) | Amazon CloudFront | Cloudflare integration required |
| **DPDP Act Compliance** | Fully compliant with in-country data residency | Fully compliant with in-country data residency | High risk: primary databases in foreign jurisdiction |
| **Ease of CI/CD** | Workload Identity Federation + gcloud | IAM OIDC + AWS CLI | Git webhook auto-deploy |
| **Monthly Staging Cost** | ~₹3,500 – ₹7,200 ($42 – $86 USD) | ~₹4,800 – ₹9,500 ($58 – $114 USD) | ~₹2,200 – ₹4,500 ($26 – $54 USD) |

---

## 3. Recommended Cloud Architecture Decision

### **Selected Primary Platform:** Google Cloud Platform (GCP) — `asia-south1` (Mumbai)
- **Rationale:**
  1. **Cloud Run** offers scale-to-zero capability for staging and dev workloads, drastically minimizing idle billing when testing is paused.
  2. Google’s subsea fiber network delivers exceptionally low RTT (<25ms) across Indian mobile telecom providers (Jio, Airtel, Vi).
  3. Direct support for PostgreSQL 16 + PostGIS on Cloud SQL with zero-configuration automated daily backups and point-in-time recovery.
  4. Google Cloud Armor provides built-in DDoS protection, IP rate limiting, and Indian geo-fencing capabilities.

### **Staging Sandbox Alternative:** Docker Staging on Host / Local Cluster
- For developer sandboxes and pre-cloud validation, `docker-compose.staging.yml` provides a bit-for-bit local simulation requiring ₹0 external spend.
