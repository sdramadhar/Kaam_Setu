'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, ArrowLeft, CheckCheck, RefreshCw } from 'lucide-react';
import { apiFetch, getStoredAccessToken } from '@/lib/api-client';
import { Badge, EmptyState } from '@/components/ui';
import { CustomerMobileBottomNav } from '@/components/navigation/MobilePortalNav';

export default function CustomerNotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const token = getStoredAccessToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const data = await apiFetch<any[]>('/api/v1/notifications');
        setNotifications(Array.isArray(data) ? data : []);
      } catch {
        setNotifications([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleMarkAllRead = async () => {
    try {
      await apiFetch('/api/v1/notifications/read-all', { method: 'PATCH' });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
    } catch {}
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 pb-24">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/customer/dashboard" className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-600">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-slate-900">Employer Notification Center</h1>
            <p className="text-xs text-slate-500">Worker applications, booking acceptances & attendance alerts</p>
          </div>
        </div>
        {notifications.length > 0 && (
          <button onClick={handleMarkAllRead} className="text-xs font-bold text-blue-800 flex items-center gap-1">
            <CheckCheck className="w-4 h-4" /> Mark All Read
          </button>
        )}
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-4">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            <RefreshCw className="w-4 h-4 animate-spin mx-auto mb-2 text-blue-700" /> Loading alerts...
          </div>
        ) : notifications.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No Employer Alerts"
            description="Booking confirmations, worker attendance check-ins, and invoice updates will appear here."
          />
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 divide-y divide-slate-100">
            {notifications.map((n) => (
              <div key={n.id} className="p-4 flex items-start justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{n.title || 'Order Update'}</div>
                  <p className="text-slate-600 mt-0.5">{n.message || n.body}</p>
                </div>
                <Badge variant={n.isRead ? 'neutral' : 'info'} size="sm">
                  {n.isRead ? 'Read' : 'New'}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </main>
      <CustomerMobileBottomNav />
    </div>
  );
}
