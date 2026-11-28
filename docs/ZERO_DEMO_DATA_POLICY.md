# ZERO DEMO DATA POLICY
**Product:** Kaam Setu (काम सेतु / ಕೆಲಸ ಸೇತು)  
**Milestone:** Phase 21  

---

## 1. Policy Statement

Kaam Setu strictly forbids hardcoded mock data, fake metrics, simulated 5-star reviews, and artificial counters in production user paths.

## 2. Invariant Rules

1. **No Fake Workers:** The application must never render hardcoded worker cards when querying a location.
2. **Authentic Empty States:** When no workers or jobs exist in a spatial radius, the application displays a legitimate empty state:
   > *"No workers available in this area yet. As soon as a trade worker registers nearby, their profile will appear here."*
3. **Real Metrics Only:** Statistics such as active workers, earnings, and completion rates are calculated solely from persistent database records.
4. **No Simulated Reviews:** Testimonial sections in production portals must originate from verified booking completions.
