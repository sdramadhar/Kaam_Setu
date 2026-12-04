/**
 * Account-Partitioned IndexedDB Storage Engine for Kaam Setu Offline Support
 * - Never stores plaintext passwords or OTP codes.
 * - Partitions drafts and queued operations per authenticated accountKey.
 * - Supports cleanup on logout or account switch to prevent shared-device leakage.
 */

export type SyncOperationState =
  | 'LOCAL_DRAFT'
  | 'PENDING_SYNC'
  | 'SYNCHRONIZING'
  | 'CONFIRMED'
  | 'RETRY_SCHEDULED'
  | 'CONFLICT'
  | 'AUTH_REQUIRED'
  | 'FAILED'
  | 'CANCELLED';

export interface QueuedSyncOperation {
  clientOpId: string;
  idempotencyKey: string;
  accountKey: string;
  type: 'PROFILE_DRAFT' | 'JOB_DRAFT' | 'ATTENDANCE_PENDING' | 'SUPPORT_DRAFT' | 'MESSAGE_DRAFT';
  label: string;
  endpoint: string;
  method: 'POST' | 'PUT' | 'PATCH';
  payload: Record<string, any>;
  state: SyncOperationState;
  attempts: number;
  maxAttempts: number;
  nextRetryAt?: number;
  lastError?: string;
  createdAt: number;
  updatedAt: number;
  expiresAt: number;
}

export interface OfflineDraftRecord {
  draftKey: string;
  accountKey: string;
  category: string;
  data: Record<string, any>;
  updatedAt: number;
}

export interface CachedReferenceRecord {
  refKey: string;
  accountKey: string;
  data: any;
  cachedAt: number;
  expiresAt: number;
}

const DB_NAME = 'kaamsetu-offline-db';
const DB_VERSION = 1;
const STORE_SYNC = 'sync_queue';
const STORE_DRAFTS = 'drafts';
const STORE_REFS = 'cached_refs';

// In-memory fallback for non-IndexedDB environments (e.g., SSR or restricted private tabs)
const memoryFallback = {
  sync: new Map<string, QueuedSyncOperation>(),
  drafts: new Map<string, OfflineDraftRecord>(),
  refs: new Map<string, CachedReferenceRecord>(),
};

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === 'undefined' || !('indexedDB' in window)) {
    return Promise.resolve(null);
  }
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(STORE_SYNC)) {
          const store = db.createObjectStore(STORE_SYNC, { keyPath: 'clientOpId' });
          store.createIndex('accountKey', 'accountKey', { unique: false });
          store.createIndex('state', 'state', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_DRAFTS)) {
          const store = db.createObjectStore(STORE_DRAFTS, { keyPath: 'draftKey' });
          store.createIndex('accountKey', 'accountKey', { unique: false });
        }
        if (!db.objectStoreNames.contains(STORE_REFS)) {
          const store = db.createObjectStore(STORE_REFS, { keyPath: 'refKey' });
          store.createIndex('accountKey', 'accountKey', { unique: false });
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function putSyncOperation(op: QueuedSyncOperation): Promise<void> {
  const db = await openDb();
  if (!db) {
    memoryFallback.sync.set(op.clientOpId, op);
    return;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE_SYNC, 'readwrite');
    tx.objectStore(STORE_SYNC).put(op);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export async function listSyncOperations(accountKey?: string): Promise<QueuedSyncOperation[]> {
  const db = await openDb();
  if (!db) {
    const all = Array.from(memoryFallback.sync.values());
    return accountKey ? all.filter((item) => item.accountKey === accountKey) : all;
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_SYNC, 'readonly');
    const store = tx.objectStore(STORE_SYNC);
    const req = accountKey ? store.index('accountKey').getAll(accountKey) : store.getAll();
    req.onsuccess = () => {
      const items = (req.result || []) as QueuedSyncOperation[];
      items.sort((a, b) => b.createdAt - a.createdAt);
      resolve(items);
    };
    req.onerror = () => resolve([]);
  });
}

export async function deleteSyncOperation(clientOpId: string): Promise<void> {
  const db = await openDb();
  if (!db) {
    memoryFallback.sync.delete(clientOpId);
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_SYNC, 'readwrite');
    tx.objectStore(STORE_SYNC).delete(clientOpId);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function saveOfflineDraft(
  accountKey: string,
  category: string,
  data: Record<string, any>
): Promise<void> {
  const draftKey = `${accountKey}:${category}`;
  const record: OfflineDraftRecord = {
    draftKey,
    accountKey,
    category,
    data,
    updatedAt: Date.now(),
  };
  const db = await openDb();
  if (!db) {
    memoryFallback.drafts.set(draftKey, record);
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_DRAFTS, 'readwrite');
    tx.objectStore(STORE_DRAFTS).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function loadOfflineDraft<T = Record<string, any>>(
  accountKey: string,
  category: string
): Promise<T | null> {
  const draftKey = `${accountKey}:${category}`;
  const db = await openDb();
  if (!db) {
    return (memoryFallback.drafts.get(draftKey)?.data as T) || null;
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_DRAFTS, 'readonly');
    const req = tx.objectStore(STORE_DRAFTS).get(draftKey);
    req.onsuccess = () => {
      const rec = req.result as OfflineDraftRecord | undefined;
      resolve(rec ? (rec.data as T) : null);
    };
    req.onerror = () => resolve(null);
  });
}

export async function saveCachedReference(
  accountKey: string,
  key: string,
  data: any,
  ttlMs = 30 * 60 * 1000
): Promise<void> {
  const refKey = `${accountKey}:${key}`;
  const now = Date.now();
  const record: CachedReferenceRecord = {
    refKey,
    accountKey,
    data,
    cachedAt: now,
    expiresAt: now + ttlMs,
  };
  const db = await openDb();
  if (!db) {
    memoryFallback.refs.set(refKey, record);
    return;
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_REFS, 'readwrite');
    tx.objectStore(STORE_REFS).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => resolve();
  });
}

export async function loadCachedReference<T = any>(
  accountKey: string,
  key: string
): Promise<{ data: T; cachedAt: number } | null> {
  const refKey = `${accountKey}:${key}`;
  const db = await openDb();
  if (!db) {
    const rec = memoryFallback.refs.get(refKey);
    if (!rec || rec.expiresAt < Date.now()) return null;
    return { data: rec.data as T, cachedAt: rec.cachedAt };
  }
  return new Promise((resolve) => {
    const tx = db.transaction(STORE_REFS, 'readonly');
    const req = tx.objectStore(STORE_REFS).get(refKey);
    req.onsuccess = () => {
      const rec = req.result as CachedReferenceRecord | undefined;
      if (!rec || rec.expiresAt < Date.now()) return resolve(null);
      resolve({ data: rec.data as T, cachedAt: rec.cachedAt });
    };
    req.onerror = () => resolve(null);
  });
}

/**
 * Purges all offline drafts, queued operations, and cached refs belonging to an account.
 * Must be invoked on logout to prevent cross-account leakage on shared mobile devices.
 */
export async function clearAccountOfflineData(accountKey: string): Promise<void> {
  for (const [k, v] of Array.from(memoryFallback.sync.entries())) {
    if (v.accountKey === accountKey) memoryFallback.sync.delete(k);
  }
  for (const [k, v] of Array.from(memoryFallback.drafts.entries())) {
    if (v.accountKey === accountKey) memoryFallback.drafts.delete(k);
  }
  for (const [k, v] of Array.from(memoryFallback.refs.entries())) {
    if (v.accountKey === accountKey) memoryFallback.refs.delete(k);
  }

  const db = await openDb();
  if (!db) return;

  const stores = [STORE_SYNC, STORE_DRAFTS, STORE_REFS] as const;
  await Promise.all(
    stores.map(
      (storeName) =>
        new Promise<void>((resolve) => {
          const tx = db.transaction(storeName, 'readwrite');
          const store = tx.objectStore(storeName);
          const idx = store.index('accountKey');
          const keyReq = idx.getAllKeys(accountKey);
          keyReq.onsuccess = () => {
            (keyReq.result || []).forEach((k) => store.delete(k));
          };
          tx.oncomplete = () => resolve();
          tx.onerror = () => resolve();
        })
    )
  );
}
