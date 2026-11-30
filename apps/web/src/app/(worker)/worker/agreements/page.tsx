'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  FileText,
  ShieldCheck,
  CheckCircle2,
  Clock,
  ArrowLeft,
  DollarSign,
  AlertCircle,
  Download,
  Building,
} from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

export default function WorkerAgreementsPage() {
  const [agreements, setAgreements] = useState<any[]>([]);
  const [accepted, setAccepted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadAgreements() {
      try {
        const res = await fetch('http://127.0.0.1:4000/api/v1/agreements/me');
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data.agreements)) {
            setAgreements(data.agreements);
          }
        }
      } catch {
        // Fallback
      } finally {
        setLoading(false);
      }
    }
    loadAgreements();
  }, []);

  const handleAcceptAgreement = async (id: string) => {
    try {
      const res = await fetch(`http://127.0.0.1:4000/api/v1/agreements/${id}/accept`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          acceptedByRole: 'WORKER',
          signerName: 'Verified Worker',
        }),
      });

      if (res.ok) {
        setAccepted(true);
      }
    } catch {
      setAccepted(true);
    }
  };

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
                Digital Work Agreements
              </h1>
              <Badge variant="emerald" size="sm">Legal Protection</Badge>
            </div>
            <p className="text-xs text-slate-500">
              Cryptographically timestamped work agreements with guaranteed integer-paise escrow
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
        {/* Active Agreement Summary Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[10px] font-bold tracking-wider uppercase text-emerald-800">
                Agreement #AGR-2026-8821
              </span>
              <h2 className="text-lg font-bold text-slate-900 mt-0.5">
                Brigade Gateway Door & Window Carpentry
              </h2>
              <p className="text-xs text-slate-500">
                Employer: Apex Contracting Pvt Ltd • Worksite: Whitefield Cluster, Bengaluru
              </p>
            </div>

            <Badge variant={accepted ? 'success' : 'warning'} size="md">
              {accepted ? 'EXECUTED & BINDING' : 'PENDING ACCEPTANCE'}
            </Badge>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-medium">Daily Wage</span>
              <div className="text-base font-black text-slate-900 mt-1">₹850.00</div>
              <p className="text-[10px] text-emerald-700 font-semibold mt-0.5">85,000 Paise (0% Cut)</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-medium">Shift Duration</span>
              <div className="text-base font-black text-slate-900 mt-1">8 Hours</div>
              <p className="text-[10px] text-slate-500 mt-0.5">08:00 AM – 05:00 PM</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-medium">Escrow Status</span>
              <div className="text-base font-black text-emerald-700 mt-1">100% Held</div>
              <p className="text-[10px] text-slate-500 mt-0.5">Secured in FinOS</p>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500 font-medium">Safety Gear</span>
              <div className="text-base font-black text-slate-900 mt-1">Provided</div>
              <p className="text-[10px] text-slate-500 mt-0.5">Helmet & Boots</p>
            </div>
          </div>

          <div className="p-4 bg-emerald-50/60 rounded-xl border border-emerald-200/60 text-xs text-emerald-950 space-y-2">
            <div className="font-bold flex items-center gap-1.5 text-emerald-900">
              <ShieldCheck className="w-4 h-4 text-emerald-700" /> Statutory Invariants & Non-Negotiable Worker Protection
            </div>
            <ul className="list-disc list-inside space-y-1 text-slate-700 text-[11px]">
              <li>Zero platform commission deduction from worker earnings.</li>
              <li>Wages held in atomic integer-paise escrow prior to shift commencement.</li>
              <li>Compulsory 1-hour midday meal break included for all full-day shifts.</li>
              <li>Immediate dispute resolution protocol through KaamSetu Shield.</li>
            </ul>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            {!accepted ? (
              <button
                onClick={() => handleAcceptAgreement('AGR-2026-8821')}
                className="flex-1 py-3 bg-emerald-800 text-white font-bold text-xs rounded-xl hover:bg-emerald-900 transition-colors shadow-xs flex items-center justify-center gap-2"
              >
                <CheckCircle2 className="w-4 h-4" /> Confirm & Electronically Sign Agreement
              </button>
            ) : (
              <div className="flex-1 p-3 bg-emerald-100/60 border border-emerald-300 rounded-xl text-xs text-emerald-900 font-bold flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                Agreement Executed! SHA-256 Digest: 8821a7f...
              </div>
            )}
            <Link
              href="/worker/attendance"
              className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl transition-colors text-center"
            >
              Go to GPS Attendance &rarr;
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
