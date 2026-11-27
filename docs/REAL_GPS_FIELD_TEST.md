# Kaam Setu (काम सेतु) — Real GPS Field Testing Runbook

**Goal:** Conduct an empirical physical walking test between two real smartphones to validate live GPS accuracy, dynamic ETA updates, and geofence arrival detection.

---

## 1. Two-Device Test Setup

- **Device A (Worker Mobile Phone):** Android smartphone running the PWA via local IP (`http://<HOST_IP>:3000`).
- **Device B (Employer Dashboard):** Laptop or second smartphone displaying the Control Tower view.

---

## 2. 500-Meter Walking Test Scenario

1. **Start at Landmark Alpha (0m):**
   - Worker logs in as Ramesh Kumar (`9845012345` / `777888`).
   - Accepts confirmed Masonry job assignment.
   - Taps "Start Journey".
   - Grants browser location permission ("Allow while using the app").
2. **Employer Verification (Laptop / Phone B):**
   - Employer observes the worker marker moving along the street path on the live map.
   - Verified telemetry displays accuracy radius (e.g. `±6m`) and speed (e.g. `4.8 km/h`).
3. **Mid-Route Pause (250m):**
   - Worker pauses for 60 seconds; employer observes the dynamic ETA adjust gracefully without jumping.
4. **Worksite Arrival (500m):**
   - Worker enters within the 75m circular perimeter of the test worksite.
   - Within 15 seconds of dwell time, the geofence arrival punch is triggered automatically.
   - Worker taps "Scan Dynamic QR" to complete digital check-in.
