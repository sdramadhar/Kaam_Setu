# Kaam Setu (काम सेतु) — Academic Project Evidence & Viva Guide

**Academic Project Title:** Local Job and Skill Matching Portal for Daily-Wage Workers  
**Institution Category:** Final Year Engineering / Capstone Project Defense  

---

## 1. Project Defense & Core Academic Contributions

1. **The Core Problem:**
   - Informal blue-collar labor markets suffer from acute information asymmetry, geographical misallocation, wage theft, and total lack of portable professional credentials.
2. **The Engineering Solution:**
   - A modular, event-driven platform combining:
     - PostGIS-powered hyperlocal spatial dispatch.
     - 6-factor composite AI matching algorithm.
     - Dynamic ETA computation with road circuity modeling (~1.28x).
     - Pessimistic concurrency locks preventing double-booking.
     - Cryptographic attendance verification (HMAC-SHA256 dynamic QR).
     - Double-entry financial ledger with integer paise precision.
3. **Societal Value:**
   - Directly addresses UN Sustainable Development Goal 8 (Decent Work & Economic Growth) by eliminating intermediary exploitation and providing dignified digital employment identity.

---

## 2. Typical Viva Defense Questions & Answers

**Q1: Why did you not use a simple cloud MySQL database?**  
*Answer:* Hyperlocal workforce dispatch relies heavily on spatial operations (geodesic distance calculations, worksite circular geofences with exit hysteresis, and bounding-box queries). PostgreSQL with PostGIS provides hardware-accelerated spatial indexes (R-Tree / GiST) and functions like `ST_DWithin` and `ST_DistanceSphere` that execute spatial queries in single-digit milliseconds.

**Q2: How do you prevent workers from being double-booked for the same shift?**  
*Answer:* We enforce pessimistic concurrency bounds and idempotency keys at the database transaction layer. Before creating an assignment, the engine checks `headcountFilled < headcountRequired` and rejects overlapping active shifts for the worker, guaranteeing zero double-booking even under concurrent race conditions.

**Q3: How do you protect worker privacy if employers can track their location?**  
*Answer:* Worker location is strictly scoped to an active, consented assignment journey. Outside of that specific commute, public discovery endpoints apply a mandatory 300m–500m coordinate jitter, completely obscuring exact home locations.
