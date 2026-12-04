'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import {
  Bell,
  ArrowLeft,
  CheckCheck,
  RefreshCw,
  Trash2,
  Database,
  AlertTriangle,
  CheckCircle2,
  Smartphone,
} from 'lucide-react';
import { apiFetch, getActiveAccountKey, getStoredAccessToken } from '@/lib/api-client';
import { listSyncOperations, QueuedSyncOperation } from '@/lib/offline-db';
import { discardSyncOperation, processSyncQueue } from '@/lib/sync-engine';
import { usePwa } from '@/components/pwa/PwaProvider';
import { Badge, EmptyState } from '@/components/ui';
import { WorkerMobileBottomNav } from '@/components/navigation/MobilePortalNav';

export default function WorkerNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [syncOps, setSyncOps] = useState<QueuedSyncOperation[]>([]);
  const [loading, setLoading] = useState(true);
  const [pushStatus, setPushStatus] = useState<string>('Checking browser Web Push capability...');
  const [errorMsg, setErrorMsg] = useState('');
  const { lowDataMode, setLowDataMode, triggerSync, isSyncing } = usePwa();

  const loadData = useCallback(async () => {
    setLoading(true);
    setErrorMsg('');
    const accountKey = getActiveAccountKey();
    const ops = await listSyncOperations(accountKey);
    setSyncOps(ops);

    const token = getStoredAccessToken();
    if (!token) {
      setNotifications([]);
      setLoading(false);
      return;
    }

    try {
      const data = await apiFetch<any[]>('/api/v1/notifications');
      setNotifications(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to load notifications.');
      setNotifications([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    if (typeof window !== 'undefined') {
      if (!('Notification' in window) || !('serviceWorker' in navigator)) {
        setPushStatus('Browser Web Push not supported in this browser environment.');
      } else if (Notification.permission === 'granted') {
        setPushStatus('Browser notifications granted (VAPID server push requires production VAPID keys).');
      } else if (Notification.permission === 'denied') {
        setPushStatus('Notification permission denied in browser settings.');
      } else {
        setPushStatus('In-app notifications active. Web Push permission not requested yet.');
      }
    }
  }, [loadData]);

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/api/v1/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to mark notifications read.');
    }
  };

  const handleRequestPushPermission = async () => {
    if (typeof window === 'undefined' || !('Notification' in window)) return;
    const perm = await Notification.requestPermission();
    setPushStatus(
      perm === 'granted'
        ? 'Permission granted. Server VAPID keys not configured in local mode; in-app delivery active.'
        : `Browser notification permission: ${perm}`
    );
  };

  const handleRetrySync = async () => {
    await triggerSync();
    const ops = await listSyncOperations(getActiveAccountKey());
    setSyncOps(ops);
  };

  const handleDiscardOp = async (id: string) => {
    await discardSyncOperation(id);
    const ops = await listSyncOperations(getActiveAccountKey());
    setSyncOps(ops);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 pb-24">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/worker/dashboard" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-slate-900">Notifications & Offline Sync</h1>
            <p className="text-xs text-slate-500">Real job alerts, sync queue status & data preferences</p>
          </div>
        </div>
        {notifications.length > 0 && (
          <button
            onClick={handleMarkAllRead}
            className="text-xs font-bold text-emerald-800 hover:underline flex items-center gap-1"
          >
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
        )}
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Sync Queue Section */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-xs">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
                <Database className="w-4 h-4 text-emerald-700" /> Offline Synchronization Queue
              </h2>
              <p className="text-xs text-slate-500">Server-authoritative sync with idempotency protection</p>
            </div>
            <button
              onClick={handleRetrySync}
              disabled={isSyncing}
              className="px-3 py-1.5 bg-emerald-800 text-white rounded-lg text-xs font-bold flex items-center gap-1 disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isSyncing ? 'animate-spin' : ''}`} />
              Sync Now
            </button>
          </div>

          {syncOps.length === 0 ? (
            <p className="text-xs text-slate-500 py-2">
              All local actions are synchronized. Zero pending offline operations.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {syncOps.map((op) => (
                <div key={op.clientOpId} className="py-3 flex items-start justify-between gap-3">
                  <div>
                    <div className="font-bold text-slate-900">{op.label}</div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      Attempts: {op.attempts}/{op.maxAttempts} • Recorded: {new Date(op.createdAt).toLocaleString()}
                    </div>
                    {op.lastError && (
                      <p className="text-[11px] text-red-700 mt-1 flex items-center gap-1">
                        <AlertTriangle className="w-3.5 h-3.5 shrink-0" /> {op.lastError}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <Badge
                      variant={
                        op.state === 'CONFIRMED'
                          ? 'success'
                          : op.state === 'CONFLICT' || op.state === 'FAILED'
                            ? 'error'
                            : 'warning'
                      }
                      size="sm"
                    >
                      {op.state}
                    </Badge>
                    <button
                      onClick={() => handleDiscardOp(op.clientOpId)}
                      aria-label="Discard queued item"
                      className="p-1 text-slate-400 hover:text-red-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Device & Low Data Settings */}
        <section className="bg-white rounded-2xl border border-slate-200 p-5 space-y-3 shadow-xs text-xs">
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-1.5">
            <Smartphone className="w-4 h-4 text-emerald-700" /> Mobile PWA & Push Preferences
          </h2>
          <p className="text-slate-600">{pushStatus}</p>
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              onClick={handleRequestPushPermission}
              className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold rounded-xl"
            >
              Configure Browser Alerts
            </button>
            <button
              onClick={() => setLowDataMode(!lowDataMode)}
              className={`px-3 py-2 font-bold rounded-xl border ${
                lowDataMode
                  ? 'bg-amber-50 border-amber-300 text-amber-900'
                  : 'bg-white border-slate-200 text-slate-700'
              }`}
            >
              Low Data Mode: {lowDataMode ? 'Enabled' : 'Disabled'}
            </button>
          </div>
        </section>

        {/* Notifications List */}
        <section className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900">Recent Platform Notifications</h2>
          {errorMsg && (
            <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">{errorMsg}</div>
          )}
          {loading ? (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center text-xs text-slate-500">
              Loading notifications...
            </div>
          ) : notifications.length === 0 ? (
            <EmptyState
              icon={Bell}
              title="No Notifications Yet"
              description="Real booking requests, agreement updates, and payment confirmations will appear here."
            />
          ) : (
            <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
              {notifications.map((n) => (
                <div key={n.id} className="p-4 flex items-start justify-between gap-3 text-xs">
                  <div>
                    <div className="font-bold text-slate-900">{n.title || 'Platform Update'}</div>
                    <p className="text-slate-600 mt-0.5">{n.message || n.body}</p>
                    <span className="text-[10px] text-slate-400">
                      {n.createdAt ? new Date(n.createdAt).toLocaleString() : ''}
                    </span>
                  </div>
                  {n.isRead ? (
                    <CheckCircle2 className="w-4 h-4 text-slate-300 shrink-0" />
                  ) : (
                    <Badge variant="emerald" size="sm">Unread</Badge>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <WorkerMobileBottomNav />
    </div>
  );
}
