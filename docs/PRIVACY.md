# ShramSetu AI — Privacy Architecture & DPDPA Compliance

**Governing Legislation:** Digital Personal Data Protection Act (DPDPA 2023, India)  
**Core Principles:** Notice, Purpose Limitation, Data Minimization, Consent Architecture, Right to Erasure  

---

## 1. Consent Architecture & Notice Delivery

In compliance with Section 6 of the DPDPA 2023, ShramSetu AI delivers clear, standalone, bilingual notices before collecting any personal data:

1. **Multilingual Consent Modals:** Notices for Geolocation, Microphone access, and Profile publishing are presented in the user's primary language (Hindi, Kannada, or English) with an optional audio readout.
2. **Granular Permissions:** Consent is unbundled. A worker can grant permission to display their trade skills without consenting to continuous live journey tracking.
3. **Withdrawable at Any Time:** Users can revoke location permissions or toggle their profile offline instantly with a single tap in the settings screen.

---

## 2. Location Privacy & Surveillance Prohibition

To protect blue-collar and pink-collar workers from predatory surveillance:

- **No Continuous Tracking:** The platform does NOT track worker movement when they are off-shift or waiting for job offers.
- **Assignment-Scoped Tracking:** Live coordinates are streamed ONLY during an active dispatch assignment (`STATUS = EN_ROUTE`) to provide employers with an accurate arrival ETA.
- **Automatic Deactivation:** Tracking shuts off automatically the instant the worker reaches the worksite geofence perimeter.
- **Home Privacy Jitter:** Exact residential coordinates are blurred by 300m–500m on all search and map views to prevent stalking or targeted harassment.

---

## 3. Data Principal Rights (DPDPA 2023)

| User Right | Platform Implementation | Verification / SLA |
| :--- | :--- | :--- |
| **Right to Access Information** | Export full profile, past assignments, and payment history in standard JSON / PDF format via Self-Service Portal. | Instant download |
| **Right to Correction & Erasure** | Update phone number, skills, or request permanent account deletion via `/api/v1/users/me/delete`. | Hard deletion within 72 hours (except financial audit records retained for statutory compliance). |
| **Grievance Redressal** | Direct in-app route to the designated Data Protection Officer (DPO) and grievance redressal officer with unique ticket tracking. | Acknowledged in 24 hours; resolved within 7 business days. |
