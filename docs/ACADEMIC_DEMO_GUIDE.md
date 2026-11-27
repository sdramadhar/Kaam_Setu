# Kaam Setu — Academic Demo Guide & Viva Preparation

## 1. Project Overview for University Examination & Evaluation
- **Official Product Title:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)
- **Tagline:** Connecting Skills. Creating Livelihoods.
- **Classification:** Distributed Hyperlocal Workforce Operating System & Multi-Tier Enterprise SaaS.
- **Primary Technological Disciplines:**
  1. Distributed Systems & Concurrency (Pessimistic locking, idempotent transitions).
  2. Geospatial Information Systems (PostGIS, Haversine, dynamic ETA, polygonal and radial geofences).
  3. Conversational AI & Multilingual NLP (Deterministic intent parsing, Kannada/Hindi voice guidance, injection protection).
  4. Fintech & Ledger Engineering (Double-entry accounting, integer paise precision, pre-payout locking).
  5. DevSecOps & High Availability (Read-replica failovers, four-eyes production gates, DPDP Act compliance).

---

## 2. Key Architecture Walkthrough for Viva Examiners
1. **Explain the Pessimistic Concurrency Invariant:**
   - *Question:* Why not use optimistic locking for worker hiring?
   - *Answer:* In hyperlocal labor marketplaces, multiple contractors often attempt to book the best rated electrician or mason at the morning muster time (07:30 AM). Optimistic locking leads to high abort rates and poor user experience for workers. We implement database-level `SELECT ... FOR UPDATE` row locks with an explicit expiration TTL, guaranteeing that once a slot is reserved, duplicate bookings are mathematically impossible.

2. **Explain Monetary Precision & Financial Safety:**
   - *Question:* Why are all financial calculations handled in integer paise?
   - *Answer:* Standard IEEE 754 floating-point arithmetic introduces rounding drift (e.g., `0.1 + 0.2 !== 0.3`). In large payroll batches or multi-worker construction sites, cumulative rounding discrepancies lead to unbalanced financial ledgers. By storing and calculating all values in integer Indian paise ($₹1 = 100\text{ paise}$), financial calculations remain exact.

3. **Explain Privacy Safeguards:**
   - *Question:* How does the system comply with India's Digital Personal Data Protection (DPDP) Act 2023?
   - *Answer:* The system implements privacy jitter (300m–500m) on worker home coordinates to prevent stalking or unsafe profiling. Continuous tracking is active only during accepted transit journeys with revocable worker consent and terminates automatically upon verified worksite geofence arrival.

---

## 3. Step-by-Step Live Demo Script for Viva Presentation
1. **Step 1: Voice AI Discovery in Kannada & Hindi**
   - Open Web UI, navigate to Rozgar Copilot or Hero Voice search.
   - Enter voice query: *"ನನಗೆ ವೈಟ್‌ಫೀಲ್ಡ್‌ನಲ್ಲಿ ಮೇಸ್ತ್ರಿ ಕೆಲಸ ಬೇಕು"* (I need masonry work in Whitefield).
   - Observe semantic keyword expansion, trade resolution to `MASON`, and regional wage intelligence calculation.
2. **Step 2: Instant Booking & Pessimistic Concurrency Lock**
   - Open Discover Workers, select a candidate, initiate instant booking.
   - Show booking status changing to `CONFIRMED` with atomic idempotency key.
3. **Step 3: Geofenced Arrival & Dynamic QR Code Attendance**
   - Navigate to Digital Attendance & Timesheets tab.
   - Generate dynamic single-use QR challenge.
   - Redeem attendance token and demonstrate automatic timesheet creation with 1.5x overtime multiplier calculation.
4. **Step 4: Startup Launch & Pilot Operations Command**
   - Switch to Startup Launch & Real-World Pilot tab.
   - Demonstrate active Bengaluru cohorts, field survey aggregated metrics, and four-eyes dual sign-off production gate.
