# Kaam Setu (काम सेतु) — Production Operations & DevSecOps Runbook

## 1. System Architecture & Component Inventory

Kaam Setu runs as a secure, distributed workforce platform engineered for high availability in the **GCP asia-south1 (Mumbai, India)** cloud region:
- **Web App (Next.js 14 App Router):** Mobile-first Progressive Web App (PWA) with offline capabilities.
- **Core API Service (Express.js / Node.js 22):** REST endpoints, Socket.IO gateways, and rate limiting.
- **Managed PostgreSQL 16 + PostGIS:** Authoritative relational store with 75m circular spatial geofences.
- **Managed Redis 7.2:** Fast cache, BullMQ distributed queues, and Socket.IO multi-instance coordination.
- **Cloud Storage:** Encrypted private buckets with expiring signed URLs for evidence and backups.

---

## 2. Standard Operational Runbooks

### Runbook 1: Production Startup & Health Verification
1. Ensure managed PostgreSQL and Redis instances are running within private VPC.
2. Verify environment configuration:
   ```bash
   APP_ENV=production
   PAYMENT_MODE=sandbox
   ENABLE_LIVE_UPI_PAYMENTS=false
   ```
3. Probe application health:
   ```bash
   curl -s http://localhost:4000/health
   # Expected response: {"status":"UP","timestamp":"..."}
   ```
4. Probe detailed readiness:
   ```bash
   curl -s http://localhost:4000/health/ready
   # Verifies DB latency (<5ms) and Redis connectivity (<2ms)
   ```

### Runbook 2: Automated Disaster Recovery & Point-in-Time Recovery
- **Target RPO (Recovery Point Objective):** $\le 15\text{ minutes}$.
- **Target RTO (Recovery Time Objective):** $\le 60\text{ minutes}$.
- **Automated Backup Procedure:**
  1. Nightly automated database dumps scheduled at 03:00 IST.
  2. Encrypted with AES-256 and uploaded to `gs://kaamsetu-backups-production-asia-south1`.
  3. Continuous WAL archiving enabled for 7-day point-in-time recovery.

### Runbook 3: Security & Fraud Incident Escalation
1. **Advance Fee Scam Flags:** When AI scans job descriptions containing advance fee prompts (`ADVANCE_FEE_SCAM_PROMPT`), job is immediately paused.
2. **Four-Eyes Administrative Approval:** Privileged suspensions require two distinct administrative reviews (`SuperadminCommandService.decideApprovalRequest`). Self-approval is strictly rejected.
3. **Emergency SOS Response:** When worker triggers One-Tap SOS, family contacts receive SMS/WhatsApp with a 4-hour expiring cryptographic URL (`sos_tok_...`).

---

## 3. Cloud FinOps & Infrastructure Budget Breakdown

For a target startup growth tier serving 25,000 daily active artisans and 5,000 daily assignments:

| Infrastructure Resource | Specification | Monthly Cost (INR) | Monthly Cost (Paise) |
| :--- | :--- | :--- | :--- |
| **Cloud SQL (PostgreSQL 16 + PostGIS)** | `db-custom-2-7680` (2 vCPU, 7.5GB RAM) | ₹16,000 | 1,600,000 paise |
| **Cloud Memorystore (Redis 7.2)** | Basic Tier 1 GB | ₹4,500 | 450,000 paise |
| **Container Compute (Cloud Run)** | Autoscaling 2-10 instances | ₹12,000 | 1,200,000 paise |
| **Cloud Storage & CDN** | 250 GB + 2 TB Egress | ₹5,000 | 500,000 paise |
| **Cloud Monitoring & Tracing** | Logs & Metrics Ingestion | ₹5,000 | 500,000 paise |
| **Total Monthly Estimated Cost** | **asia-south1 (Mumbai)** | **₹42,500** | **4,250,000 paise** |
