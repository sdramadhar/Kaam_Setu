# Kaam Setu (काम सेतु) — GPS, Navigation & Live Tracking Validation

**Auditor:** Geospatial Systems Engineer  

---

## 1. Quality Filters & Telemetry Safeguards

- **$\le 120\text{m}$ Accuracy Filter:** Malformed or degraded readings are rejected from route polyline calculation.
- **$\le 180\text{s}$ Freshness Filter:** Stale breadcrumbs older than 3 minutes trigger a "Stale Location Warning" on the employer's dashboard.
- **$140\text{ km/h}$ Teleport Filter:** GPS multipath jumps implying supersonic urban movement are discarded.
- **3-Point Weighted Moving Average:** Jitter is smoothed continuously.

---

## 2. Dynamic ETA & Route Circuity Modeling
- **Circuity Factor:** Urban road circuity is modeled at **1.28x** straight-line Haversine distance.
- **Blended Velocity:** Dynamic ETA adapts using $0.6 \times v_{observed} + 0.4 \times v_{baseline}$.
- **Transparent Traffic Reporting:** When external live traffic feeds are not connected, the system transparently reports `NO_TRAFFIC_DATA` rather than fabricating simulated congestion.
