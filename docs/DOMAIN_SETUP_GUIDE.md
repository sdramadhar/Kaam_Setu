# Kaam Setu (काम सेतु) — Domain Setup & DNS Configuration Guide

**Target Domain:** `kaamsetu.in` (Placeholder until founder selection and verification)  

---

## 1. Recommended DNS Record Architecture

| Subdomain | Record Type | Target / Value | Purpose |
| :--- | :---: | :--- | :--- |
| `@` (apex) | `A` / `ALIAS` | Anycast IP (Cloudflare / Cloud CDN) | Public marketing website & PWA root |
| `www` | `CNAME` | `kaamsetu.in` | Canonical redirect to apex |
| `api` | `CNAME` | `ghs.googlehosted.com.` | API Gateway Cloud Run endpoint |
| `staging` | `CNAME` | `ghs.googlehosted.com.` | Staging pre-production environment |
| `status` | `CNAME` | `statuspage.incident.io` | Independent uptime status page |

---

## 2. Email Deliverability & Anti-Spoofing Records

- **SPF:** `v=spf1 include:_spf.google.com ~all`
- **DKIM:** 2048-bit RSA key configured via Google Workspace or transactional provider.
- **DMARC:** `v=DMARC1; p=reject; rua=mailto:dmarc-reports@kaamsetu.in`
