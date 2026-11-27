# Kaam Setu (काम सेतु) — Known Limitations & Risk Boundaries

**Document Purpose:** Honest disclosure of platform boundaries, pending integrations, and architectural constraints.

---

## 1. Known Architectural Limitations

1. **PWA Background Location Suspensions:**
   - On iOS (Safari) and Android when battery saver is aggressive, the mobile operating system may suspend PWA JavaScript execution when the phone screen is locked.
   - *Mitigation:* The worker is instructed to keep the phone screen awake during active transit navigation, or use the hands-free audio HUD.
2. **Urban GPS Canyon Multipath Reflections:**
   - In dense high-rise corridors (e.g. narrow streets between 5-story buildings), GPS accuracy can temporarily degrade beyond 50m.
   - *Mitigation:* The 120m accuracy filter and 3-point weighted moving average filter prevent erratic jumps, and supervisors have a manual confirmation code fallback for attendance.
3. **Live External Provider Dependency:**
   - Real SMS OTP delivery and live UPI payouts require commercial entity registration (Private Limited / LLP, GSTIN, Bank Current Account).
   - *Mitigation:* Deterministic cryptographic sandbox adapters allow 100% full-stack testing without external provider risk.
