# Kaam Setu (काम सेतु) — GPS Field Test Protocol & Accuracy Standards

**Auditor:** Geospatial Systems Engineer & Mobile QA Lead  
**Standards:** WGS-84 Geodesic Coordinates, Haversine/Vincenty Distance, Android FusedLocationProvider / iOS CoreLocation  

---

## 1. Quality Filters & Telemetry Rejection Invariants

All mobile GPS telemetry ingested via `POST /api/v1/tracking/:id/telemetry` is strictly evaluated against the following rules:

1. **Accuracy Threshold ($R_{acc} \le 120\text{ m}$):** Readings where GPS accuracy exceeds 120m are flagged as degraded and rejected from precise navigation calculations.
2. **Timestamp Freshness ($T_{current} - T_{reading} \le 180\text{ s}$):** Stale coordinates older than 3 minutes are rejected.
3. **Clock Drift Protection ($T_{reading} - T_{current} \le 60\text{ s}$):** Future-dated telemetry exceeding 60s clock skew is rejected.
4. **Teleportation Defense ($v \le 140\text{ km/h}$):** Jumps implying urban speeds greater than 140 km/h between successive points are flagged as GPS multipath reflections and rejected.
5. **Weighted Moving Average Smoothing:** Real coordinates are smoothed using a 3-point moving average to filter out satellite jitter.

---

## 2. Controlled Physical Test Scenarios

| Test Scenario | Environment | Expected Accuracy Radius | Expected Behavior |
| :--- | :--- | :---: | :--- |
| **Open Sky Outdoor** | Worksite open ground | 3m – 8m | Optimal navigation; high-confidence ETA |
| **Urban Canyon Street** | Between 4-5 story buildings | 15m – 35m | Moderate jitter; smoothed by moving average filter |
| **Indoor / Basement** | Inside parking or deep warehouse | > 120m | Flagged as degraded; falls back to manual check-in |
| **Walking Commute** | 1.2 km pedestrian journey | 5m – 12m | Steady 4–5 km/h walking updates; turn maneuvers |
| **Two-Wheeler Commute** | 4.5 km arterial road route | 8m – 20m | 25–40 km/h telemetry; hands-free navigation UI |
