/**
 * Intelligent Synchronization Engine for Kaam Setu
 * - Idempotency keys & unique clientOpId prevent duplicate server submissions.
 * - Server-authoritative conflict resolution for HTTP 409 / 410 / 412.
 * - Exponential backoff retry scheduling + Background Sync registration when supported.
 */
import { apiFetch, ApiClientError, checkBackendReachable, getActiveAccountKey } from './api-client.ts';
import {
  listSyncOperations,
  putSyncOperation,
  deleteSyncOperation,
} from './offline-db.ts';
import type { QueuedSyncOperation } from './offline-db.ts';

export async function enqueueSyncOperation(params: {
  type: QueuedSyncOperation['type'];
  label: string;
  endpoint: string;
  method?: 'POST' | 'PUT' | 'PATCH';
  payload: Record<string, any>;
  ttlMs?: number;
}): Promise<QueuedSyncOperation> {
  const now = Date.now();
  const idempotencyKey = `idemp_${params.type.toLowerCase()}_${now}_${Math.random().toString(36).slice(2, 10)}`;
  const op: QueuedSyncOperation = {
    clientOpId: `op_${now}_${Math.random().toString(36).slice(2, 8)}`,
    idempotencyKey,
    accountKey: getActiveAccountKey(),
    type: params.type,
    label: params.label,
    endpoint: params.endpoint,
    method: params.method || 'POST',
    payload: {
      ...params.payload,
      idempotencyKey,
      clientRecordedAt: new Date(now).toISOString(),
    },
    state: 'PENDING_SYNC',
    attempts: 0,
    maxAttempts: 5,
    createdAt: now,
    updatedAt: now,
    expiresAt: now + (params.ttlMs || 24 * 60 * 60 * 1000),
  };

  await putSyncOperation(op);
  notifyQueueUpdated();

  // Attempt Background Sync API registration if supported
  if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.ready;
      if ('sync' in reg) {
        await (reg as any).sync.register('kaamsetu-sync');
      }
    } catch {
      // Foreground fallback remains active
    }
  }

  return op;
}

export async function processSyncQueue(forceAll = false): Promise<{
  processed: number;
  confirmed: number;
  conflicts: number;
  failed: number;
}> {
  const accountKey = getActiveAccountKey();
  const reachable = await checkBackendReachable();
  if (!reachable) {
    return { processed: 0, confirmed: 0, conflicts: 0, failed: 0 };
  }

  const queue = await listSyncOperations(accountKey);
  const now = Date.now();
  let processed = 0;
  let confirmed = 0;
  let conflicts = 0;
  let failed = 0;

  // FIFO dependency ordering by createdAt ascending
  const eligible = [...queue]
    .sort((a, b) => a.createdAt - b.createdAt)
    .filter((op) => {
      if (op.state === 'CONFIRMED' || op.state === 'CANCELLED') return false;
      if (op.expiresAt < now) return true; // handle expiration
      if (forceAll && (op.state === 'RETRY_SCHEDULED' || op.state === 'AUTH_REQUIRED' || op.state === 'FAILED')) {
        return true;
      }
      if (op.state === 'PENDING_SYNC') return true;
      if (op.state === 'RETRY_SCHEDULED' && (!op.nextRetryAt || op.nextRetryAt <= now)) return true;
      return false;
    });

  for (const op of eligible) {
    if (op.expiresAt < now) {
      await putSyncOperation({
        ...op,
        state: 'FAILED',
        lastError: 'Operation expired before synchronization could complete.',
        updatedAt: Date.now(),
      });
      failed++;
      continue;
    }

    processed++;
    await putSyncOperation({
      ...op,
      state: 'SYNCHRONIZING',
      updatedAt: Date.now(),
    });
    notifyQueueUpdated();

    try {
      await apiFetch(op.endpoint, {
        method: op.method,
        body: op.payload,
      });

      await putSyncOperation({
        ...op,
        state: 'CONFIRMED',
        attempts: op.attempts + 1,
        lastError: undefined,
        updatedAt: Date.now(),
      });
      confirmed++;
    } catch (err: any) {
      const apiErr = err instanceof ApiClientError ? err : new ApiClientError(err?.message || 'Sync error');
      const nextAttempts = op.attempts + 1;

      if (apiErr.isAuthError || apiErr.status === 401 || apiErr.status === 403) {
        await putSyncOperation({
          ...op,
          state: 'AUTH_REQUIRED',
          attempts: nextAttempts,
          lastError: 'Authentication required before syncing this action.',
          updatedAt: Date.now(),
        });
        failed++;
      } else if (apiErr.status === 409 || apiErr.status === 410 || apiErr.status === 412) {
        await putSyncOperation({
          ...op,
          state: 'CONFLICT',
          attempts: nextAttempts,
          lastError: apiErr.message || 'Server conflict detected. Please review and discard or update.',
          updatedAt: Date.now(),
        });
        conflicts++;
      } else if (nextAttempts >= op.maxAttempts) {
        await putSyncOperation({
          ...op,
          state: 'FAILED',
          attempts: nextAttempts,
          lastError: apiErr.message,
          updatedAt: Date.now(),
        });
        failed++;
      } else {
        const backoffMs = Math.min(60000, Math.pow(2, nextAttempts) * 1000);
        await putSyncOperation({
          ...op,
          state: 'RETRY_SCHEDULED',
          attempts: nextAttempts,
          nextRetryAt: Date.now() + backoffMs,
          lastError: apiErr.message,
          updatedAt: Date.now(),
        });
        failed++;
      }
    }
  }

  notifyQueueUpdated();
  return { processed, confirmed, conflicts, failed };
}

export async function discardSyncOperation(clientOpId: string): Promise<void> {
  await deleteSyncOperation(clientOpId);
  notifyQueueUpdated();
}

function notifyQueueUpdated(): void {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('kaamsetu:sync-updated'));
  }
}
