# Kaam Setu (काम सेतु) — Low-Connectivity & Offline UX Report

**Auditor:** Mobile Frontend Architect & Resilience Specialist  
**Simulated Network Profiles:** 2G / GPRS (50 kbps, 800ms RTT), Flaky 3G (250 kbps, 300ms RTT, 10% packet drop), Complete Offline Disconnection.

---

## 1. Offline Architectural Resilience

1. **IndexedDB Telemetry Buffer:**
   - When network connectivity is lost during an active commute, GPS breadcrumbs are buffered in a FIFO bounded queue (max 500 coordinates).
   - Each record retains its original device timestamp and sequence number.
2. **Atomic Batch Reconnection Sync:**
   - On network restoration, `POST /api/v1/tracking/:id/telemetry/batch` sends the buffered coordinates in a single compressed payload.
   - The backend checks for duplicate timestamps and inserts missing segments in order.
3. **Offline Visual Indicators:**
   - A persistent, non-intrusive status pill displays:
     - 🟢 **Live (Connected)**
     - 🟡 **Offline — Buffering Telemetry (X updates pending)**
     - 🔴 **Disconnected — Reconnecting...**
4. **Draft Safety:**
   - Job postings and timesheet corrections are saved to local storage so worker/employer input is never lost during sudden page reloads or battery death.
