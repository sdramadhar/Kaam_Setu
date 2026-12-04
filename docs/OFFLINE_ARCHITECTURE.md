# Kaam Setu Offline-First Architecture

## Feature Classification

| Feature | Classification | Notes |
|---|---|---|
| Public Pages, `/install`, `/offline`, Static Assets | Cached / Available Offline | Precached or cached by [sw.js](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/public/sw.js) |
| Emergency `112` / `1091` Direct Dial | Available Offline | Cellular `tel:` links rendered in `/offline` and `/worker/safety` |
| Worker Job Listing Snapshot | Cached Read-Only Snapshot | TTL-bounded in IndexedDB (`cached_refs`) with `cachedAt` notice |
| Employer Work Order Drafts | Offline Draft + Queued Sync | Stored per-account in IndexedDB (`drafts` / `sync_queue`) |
| GPS Attendance Evidence | Queued Pending Sync Only | Marked `PENDING_SYNC`; **never** marked verified until backend accepts |
| OTP Auth, Bookings, FinOS Payouts, Admin Controls | Online Required (Server-Authoritative) | `/api/*` is strictly network-only in Service Worker |

## Privacy & Shared Device Isolation

All IndexedDB records (`sync_queue`, `drafts`, `cached_refs`) in [offline-db.ts](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/src/lib/offline-db.ts) are keyed by `accountKey` and wiped via `clearAccountOfflineData` on logout. Passwords and OTPs are never written to IndexedDB.
