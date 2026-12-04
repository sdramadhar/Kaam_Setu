'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { Bell, ArrowLeft, ShieldAlert } from 'lucide-react';
import { apiFetch } from '@/lib/api-client';
import { Badge } from '@/components/ui';

export default function AdminNotificationsPage() {
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await apiFetch<any>('/api/v1/admin/audit-logs');
        setAlerts(Array.isArray(res?.logs) ? res.logs : []);
      } catch {
        setAlerts([]);
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col">
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Link href="/admin/dashboard" className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white">
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-base font-bold text-white">Administrative Governance Alerts</h1>
            <p className="text-xs text-slate-400">Audit notifications, safety escalations & risk events</p>
          </div>
        </div>
        <Badge variant="warning" size="sm">SUPER_ADMIN</Badge>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-6 space-y-4">
        {loading ? (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 text-center text-xs text-slate-400">
            Loading administrative events...
          </div>
        ) : alerts.length === 0 ? (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-8 text-center space-y-2">
            <Bell className="w-8 h-8 text-slate-600 mx-auto" />
            <h2 className="text-sm font-bold text-white">Zero Active Alerts</h2>
            <p className="text-xs text-slate-400">No governance or escalation events recorded yet.</p>
          </div>
        ) : (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 divide-y divide-slate-800 text-xs">
            {alerts.map((a) => (
              <div key={a.id} className="p-4 flex items-center justify-between gap-3">
                <div>
                  <span className="font-bold text-amber-400">{a.action}</span>
                  <p className="text-slate-400 mt-0.5">{a.reason || a.targetId}</p>
                </div>
                <span className="text-[11px] font-mono text-slate-500">
                  {a.timestamp ? new Date(a.timestamp).toLocaleString() : ''}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
