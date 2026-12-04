import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import { apiFetch, ApiClientError } from '../../apps/web/src/lib/api-client.ts';
import {
  clearAccountOfflineData,
  listSyncOperations,
  loadCachedReference,
  loadOfflineDraft,
  saveCachedReference,
  saveOfflineDraft,
} from '../../apps/web/src/lib/offline-db.ts';
import { enqueueSyncOperation, processSyncQueue } from '../../apps/web/src/lib/sync-engine.ts';

describe('Kaam Setu — Stage 9 PWA API Client, Offline Storage & Sync Engine', () => {
  it('API Client: Prevents HTML <!DOCTYPE JSON parse crash by returning structured error', async () => {
    const origFetch = globalThis.fetch;
    globalThis.fetch = async () =>
      new Response('<!DOCTYPE html><html><body>502 Bad Gateway</body></html>', {
        status: 502,
        headers: { 'content-type': 'text/html' },
      });

    try {
      await assert.rejects(
        async () => {
          await apiFetch('/api/v1/jobs', { skipAuth: true });
        },
        (err) => {
          assert.ok(err instanceof ApiClientError);
          assert.equal(err.code, 'UPSTREAM_HTML_ERROR');
          assert.equal(err.status, 502);
          return true;
        }
      );
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('Offline Storage: Enforces strict per-account cache isolation and logout cleanup', async () => {
    await saveOfflineDraft('WORKER:w1', 'job_draft', { title: 'Worker 1 Draft' });
    await saveOfflineDraft('WORKER:w2', 'job_draft', { title: 'Worker 2 Draft' });
    await saveCachedReference('WORKER:w1', 'public_jobs', [{ id: 'j1' }]);

    assert.deepEqual(await loadOfflineDraft('WORKER:w1', 'job_draft'), { title: 'Worker 1 Draft' });
    assert.deepEqual(await loadOfflineDraft('WORKER:w2', 'job_draft'), { title: 'Worker 2 Draft' });

    await clearAccountOfflineData('WORKER:w1');
    assert.equal(await loadOfflineDraft('WORKER:w1', 'job_draft'), null);
    assert.equal(await loadCachedReference('WORKER:w1', 'public_jobs'), null);
    assert.deepEqual(await loadOfflineDraft('WORKER:w2', 'job_draft'), { title: 'Worker 2 Draft' });

    await clearAccountOfflineData('WORKER:w2');
  });

  it('Sync Engine: Assigns unique idempotency key and detects server 409 conflict', async () => {
    const origFetch = globalThis.fetch;
    let callCount = 0;

    globalThis.fetch = async (url) => {
      callCount++;
      if (String(url).includes('/api/v1/health')) {
        return new Response(JSON.stringify({ status: 'UP' }), {
          status: 200,
          headers: { 'content-type': 'application/json' },
        });
      }
      return new Response(JSON.stringify({ error: 'Slot already locked by another employer' }), {
        status: 409,
        headers: { 'content-type': 'application/json' },
      });
    };

    try {
      const queued = await enqueueSyncOperation({
        type: 'ATTENDANCE_PENDING',
        label: 'Test Check-In',
        endpoint: '/api/v1/attendance/check-in',
        payload: { workerId: 'w_sync_test' },
      });
      assert.ok(queued.idempotencyKey.startsWith('idemp_attendance_pending_'));
      assert.equal(queued.state, 'PENDING_SYNC');

      const summary = await processSyncQueue(true);
      assert.equal(summary.conflicts, 1);

      const ops = await listSyncOperations('anonymous');
      const updated = ops.find((o) => o.clientOpId === queued.clientOpId);
      assert.equal(updated?.state, 'CONFLICT');
      assert.ok(callCount >= 2);
    } finally {
      globalThis.fetch = origFetch;
      await clearAccountOfflineData('anonymous');
    }
  });
});
