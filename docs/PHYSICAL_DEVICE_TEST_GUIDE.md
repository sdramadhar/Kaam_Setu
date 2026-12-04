# Kaam Setu (काम सेतु) — Physical Device Field Testing Guide

**Objective:** Practical, step-by-step instructions for the founder and team to test the live platform between two real smartphones over a local Wi-Fi or mobile hotspot.

---

## 1. Network Preparation (Founder Host Computer)

1. Connect the host computer and both smartphones to the **same Wi-Fi network** or a smartphone mobile hotspot.
2. Find the host computer's local IP address:
   ```powershell
   ipconfig | findstr /i "IPv4"
   # Example: 192.168.1.15
   ```
3. Start the Next.js development or production server bound to all interfaces:
   ```bash
   pnpm --filter @shramsetu/web dev -- -H 0.0.0.0 -p 3001
   ```
4. Verify firewall allows inbound traffic on port `3001` (Web UI) and port `4000` (API). Note: Port `3000` is reserved for the separate sibling project and must not be bound.

---

## 2. Two-Phone Field Rehearsal Scenario

```
[Phone A: Worker Device]                         [Phone B: Employer Device]
        │                                                │
1. Open http://192.168.1.15:3001                 1. Open http://192.168.1.15:3001
2. Install PWA ("Add to Home screen")            2. Post Job: Masonry at Worksite
3. Complete Onboarding (Hindi/Kannada)                   │
4. Search nearby jobs -> Tap Apply                       ▼
        │                                        3. Review Application -> Issue Offer
        ▼                                                │
5. Accept Offer & Work Agreement                         ▼
6. Tap "Start Journey to Worksite"               4. Open "Live Journey Control Tower"
        │                                                │
        ├── Worker walks toward worksite (500m) ─────────┤ (Sees moving marker & ETA)
        ▼                                                │
7. Worker arrives within 75m geofence            5. Arrival confirmed automatically
8. Tap "Scan Worksite QR" to Check In                    │
9. Complete shift & Check Out                    6. Review & approve digital timesheet
```

---

## 3. Human Observation Checklist

- [ ] **PWA Installability:** Did the browser show the "Install App" banner or prompt?
- [ ] **GPS Prompt Clarity:** Was the browser location request clear and easy to understand?
- [ ] **Map Responsiveness:** Did the map pan and zoom smoothly without lag on the worker's device?
- [ ] **Sunlight Readability:** Was the high-contrast UI legible under bright outdoor conditions?
- [ ] **Arrival Detection:** Did the geofence acknowledge arrival within 15 seconds of entering the 75m perimeter?
