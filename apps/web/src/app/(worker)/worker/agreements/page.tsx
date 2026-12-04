'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { FileText, ShieldCheck, CheckCircle2, ArrowLeft } from 'lucide-react';
import { Badge, EmptyState } from '@/components/ui';
import { apiFetch } from '@/lib/api-client';
import { WorkerMobileBottomNav } from '@/components/navigation/MobilePortalNav';

export default function WorkerAgreementsPage() {
  const [agreements, setAgreements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

  useEffect(() => {
    async function loadAgreements() {
      try {
        const data = await apiFetch<any>('/api/v1/agreements/me');
        setAgreements(Array.isArray(data?.agreements) ? data.agreements : []);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Unable to load work agreements.');
      } finally {
        setLoading(false);
      }
    }
    loadAgreements();
  }, []);

  const handleAcceptAgreement = async (id: string) => {
    setAcceptingId(id);
    setErrorMsg('');
    try {
      const res = await apiFetch<any>(`/api/v1/agreements/${id}/accept`, {
        method: 'POST',
        body: {
          acceptedByRole: 'WORKER',
          signerName: 'Authenticated Worker',
        },
      });
      if (res?.agreement) {
        setAgreements((prev) => prev.map((a) => (a.id === id ? res.agreement : a)));
      }
    } catch (err: any) {
      setErrorMsg(err?.message || 'Failed to record agreement acceptance.');
    } finally {
      setAcceptingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 pb-24">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/worker/dashboard"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">Digital Work Agreements</h1>
              <Badge variant="emerald" size="sm">Versioned Terms</Badge>
            </div>
            <p className="text-xs text-slate-500">Clear plain-language job terms linked to confirmed bookings</p>
          </div>
        </div>

        <Link href="/worker/dashboard" className="text-xs text-slate-600 hover:text-slate-900 font-bold">
          Dashboard
        </Link>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {errorMsg && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-xs text-red-800">
            {errorMsg}
          </div>
        )}

        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-xs text-slate-500">
            Loading work agreements...
          </div>
        ) : agreements.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="No Active Work Agreements"
            description="Digital work agreements are generated automatically when an employer confirms a work order with you. Zero placeholder contracts are displayed."
          />
        ) : (
          <div className="space-y-4">
            {agreements.map((agr) => {
              const isAccepted = Boolean(agr.workerAcceptedAt || agr.status === 'EXECUTED');
              return (
                <div key={agr.id} className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-5">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
                    <div>
                      <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-800">
                        Agreement #{agr.id}
                      </span>
                      <h2 className="text-lg font-bold text-slate-900 mt-0.5">{agr.title || 'Work Assignment Terms'}</h2>
                      <p className="text-xs text-slate-500">{agr.worksiteName || 'Configured Worksite'}</p>
                    </div>
                    <Badge variant={isAccepted ? 'success' : 'warning'} size="md">
                      {agr.status || (isAccepted ? 'ACCEPTED' : 'PENDING_ACCEPTANCE')}
                    </Badge>
                  </div>

                  <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200/60 text-xs text-emerald-950 space-y-1.5">
                    <div className="font-bold flex items-center gap-1.5 text-emerald-900">
                      <ShieldCheck className="w-4 h-4 text-emerald-700" /> Worker Protections
                    </div>
                    <p className="text-[11px] text-slate-700">
                      Zero platform commission deduction from your wages. Agreed wage: ₹{((agr.agreedWagePaise || 0) / 100).toFixed(2)}.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    {!isAccepted ? (
                      <button
                        onClick={() => handleAcceptAgreement(agr.id)}
                        disabled={acceptingId === agr.id}
                        className="flex-1 py-3 bg-emerald-800 text-white font-bold text-xs rounded-xl hover:bg-emerald-900 transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        {acceptingId === agr.id ? 'Recording Acceptance...' : 'Confirm & Accept Terms'}
                      </button>
                    ) : (
                      <div className="flex-1 p-3 bg-emerald-100/60 border border-emerald-300 rounded-xl text-xs text-emerald-900 font-bold flex items-center justify-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                        Accepted ({agr.workerAcceptedAt ? new Date(agr.workerAcceptedAt).toLocaleString() : 'Recorded'})
                      </div>
                    )}
                    <Link
                      href="/worker/attendance"
                      className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl text-center"
                    >
                      GPS Attendance &rarr;
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      <WorkerMobileBottomNav />
    </div>
  );
}
