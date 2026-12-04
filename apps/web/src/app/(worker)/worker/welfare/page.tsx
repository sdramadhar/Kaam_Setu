'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  HeartHandshake,
  ExternalLink,
  ArrowLeft,
  CheckCircle2,
  Building,
  ShieldCheck,
  FileCheck,
} from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

import { apiFetch } from '@/lib/api-client';
import { WorkerMobileBottomNav } from '@/components/navigation/MobilePortalNav';

export default function WorkerWelfarePage() {
  const [schemes, setSchemes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadSchemes() {
      try {
        const data = await apiFetch<any>('/api/v1/welfare/schemes');
        const list = Array.isArray(data) ? data : data?.schemes || data?.value || [];
        setSchemes(list);
      } catch {
        // Fallback handled
      } finally {
        setLoading(false);
      }
    }
    loadSchemes();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/worker/dashboard"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">
                Government Welfare & Social Security
              </h1>
              <Badge variant="emerald" size="sm">Direct Benefit</Badge>
            </div>
            <p className="text-xs text-slate-500">
              Verified official schemes: e-Shram, PM Vishwakarma, and BOCW state welfare boards
            </p>
          </div>
        </div>

        <Link
          href="/worker/dashboard"
          className="text-xs text-slate-600 hover:text-slate-900 font-bold"
        >
          Exit to Dashboard
        </Link>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">
        <div className="space-y-4">
          {schemes.map((s) => (
            <div key={s.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{s.name}</h3>
                  <p className="text-xs text-slate-500 font-medium">{s.ministry}</p>
                </div>
                <Badge variant="success" size="sm">{s.status}</Badge>
              </div>

              <p className="text-xs text-slate-700 leading-relaxed">
                <strong>Statutory Benefits:</strong> {s.benefits}
              </p>

              <div className="flex items-center justify-between pt-2 text-xs">
                <span className="text-[11px] text-slate-400">100% Direct Official Portal Access</span>
                <a
                  href={s.officialPortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-800 text-white font-bold rounded-lg hover:bg-emerald-900 transition-colors text-xs shadow-2xs"
                >
                  Apply on Official Portal <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      </main>
      <WorkerMobileBottomNav />
    </div>
  );
}
