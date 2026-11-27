# Kaam Setu (काम सेतु) — Startup Risk Register & Mitigation Strategy

**Auditor:** Startup CTO & Cybersecurity Risk Lead  

---

## 1. Risk Matrix

| Risk ID | Domain | Risk Description | Severity | Likelihood | Mitigation Strategy | Owner |
| :--- | :--- | :--- | :---: | :---: | :--- | :--- |
| **RSK-01** | Regulatory | DPDP Act 2023 compliance challenge | High | Low | In-country data hosting in Mumbai, coordinate jitter, granular consent | Legal / DPO |
| **RSK-02** | Financial | Payment gateway account suspension | High | Low | Dual gateway adapter architecture (Razorpay + Cashfree fallback) | FinOps Lead |
| **RSK-03** | Operations | Worker no-show after booking offer | Medium | Medium | Automated job rescue engine decrements capacity and alerts nearby backups | Ops Lead |
| **RSK-04** | Technical | High GPS multipath jitter in urban canyons | Medium | High | 120m accuracy filter, 140 km/h teleport rejection, weighted moving average | Geospatial Lead |
| **RSK-05** | Marketplace | Employer wage dispute / delayed payment | High | Low | Digital timesheet engine with 1.5x overtime integer paise pre-agreement | Product Lead |
