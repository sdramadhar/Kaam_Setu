# ShramSetu AI — Risk Register & Mitigation Strategy

---

## 1. Risk Matrix

| Risk ID | Risk Description | Category | Impact | Likelihood | Mitigation Strategy | Owner |
| :---: | :--- | :---: | :---: | :---: | :--- | :--- |
| **RSK-01** | Mobile browser kills background location tracking when phone screen locks | Technical | High | High | Implement Screen Wake Lock API in PWA; transparently communicate PWA limitations; design future React Native background service; provide external maps handoff. | Lead Mobile / Web |
| **RSK-02** | Fraudulent GPS spoofing by workers to claim unworked hours | Operational | High | Medium | Require consecutive GPS points with accuracy < 25m; cross-reference cellular tower/IP; require employer/supervisor co-signature on site. | Security / QA |
| **RSK-03** | Low-literacy workers unable to navigate text-based interface | Usability | Critical | High | Implement voice-first audio readout, intuitive trade icons, minimal text, and high-contrast color status pills. | Product & UI/UX |
| **RSK-04** | Disconnected or slow 2G/3G network in peri-urban areas | Technical | High | High | Offline-first PWA caching; lightweight bundle size (<3MB); IndexedDB queue for delayed synchronization; SMS fallback. | Full-Stack Architect |
| **RSK-05** | Delayed or unpaid wages leading to worker platform abandonment | Economic | Critical | Medium | Digital Work Agreements with clear escrow/settlement records; automatic supervisor escalation; zero fees for workers. | CTO / FinTech Lead |
| **RSK-06** | Third-party AI/ASR provider downtime (e.g. Bhashini/Gemini API limits) | Dependency | Medium | Medium | Local deterministic fallback matching rules, static translation dictionaries, and keyword-based fallback intent parser. | AI / ML Engineer |
