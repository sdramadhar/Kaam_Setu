# ShramSetu AI — Threat Model (STRIDE Methodology)

**Threat Analysis Model:** Microsoft STRIDE (Spoofing, Tampering, Repudiation, Information Disclosure, Denial of Service, Elevation of Privilege)  

---

## 1. Threat Analysis Matrix

| Threat Category | Potential Attack Vector | Impact Level | Likelihood | Mitigation Strategy in ShramSetu AI |
| :--- | :--- | :---: | :---: | :--- |
| **Spoofing** | Attacker impersonates a verified contractor or creates fake worker profiles | High | Medium | Mobile OTP verification + optional government credential review; device fingerprinting and suspicious IP detection. |
| **Spoofing** | Attacker spoofs GPS coordinates to simulate fake attendance at worksite | High | High | Geofence arrival requires consecutive GPS readings with accuracy < 25m; cross-checks cellular tower / IP geolocation; supervisor co-signature. |
| **Tampering** | Malicious employer alters wage terms or hours after worker completes shift | High | Low | Digital Work Agreements are signed with SHA-256 hashes upon mutual acceptance; any database record tampering invalidates the agreement hash. |
| **Tampering** | Intercepting and altering payment webhook payload | Critical | Low | Strict HMAC-SHA256 signature verification on all incoming webhook payloads using a private shared secret; replay prevention via timestamp window. |
| **Repudiation** | Worker or employer denies receiving payment or agreed shift attendance | Medium | Medium | Immutable digital ledger entry with payment gateway transaction reference, timestamp, and digital payment receipt. |
| **Information Disclosure** | Scraping home addresses or phone numbers of female domestic workers | Critical | High | Public profiles mask home location by 500m; phone numbers masked through virtual proxy calling / in-app chat until assignment is locked. |
| **Denial of Service** | Flooding dispatch endpoints or OTP endpoints with bot traffic | High | Medium | Redis sliding-window rate limiting; Cloudflare Turnstile / Bot Management; aggressive IP bans for suspicious bursts. |
| **Elevation of Privilege** | Normal worker or employer tampering with JWT payload to access admin routes | Critical | Low | Asymmetric JWT signing (RS256 / Ed25519) with server-side public key validation; role guards explicitly verified on every controller method. |
