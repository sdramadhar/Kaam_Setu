# Kaam Setu Synchronization Engine

Implemented in [sync-engine.ts](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/src/lib/sync-engine.ts) and [offline-db.ts](file:///c:/Users/sdram/OneDrive/Desktop/Kaam_Setu/apps/web/src/lib/offline-db.ts).

## Lifecycle States

- `LOCAL_DRAFT`: Editable draft in IndexedDB `drafts` store.
- `PENDING_SYNC`: Enqueued with unique `clientOpId`, `idempotencyKey`, and `expiresAt`.
- `SYNCHRONIZING`: Active backend replay after `/api/v1/health` reachability check.
- `CONFIRMED`: Accepted by backend API.
- `RETRY_SCHEDULED`: Exponential backoff (`2s`, `4s`, `8s`, ..., max `60s`, up to 5 attempts).
- `CONFLICT`: Server-authoritative rejection (`HTTP 409`, `410`, or `412`); surfaces message for user review/discard.
- `AUTH_REQUIRED`: `HTTP 401`/`403`; paused until user re-authenticates.
- `FAILED`: Exceeded max attempts or operation TTL expiration.
- `CANCELLED`: Discarded by user in `/worker/notifications`.

## Background Sync & Fallback

Registers Background Sync (`kaamsetu-sync`) when `registration.sync` is supported; falls back cleanly to browser `online` events and manual retry triggers.
