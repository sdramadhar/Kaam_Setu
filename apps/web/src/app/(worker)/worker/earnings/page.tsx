'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, DollarSign } from 'lucide-react';
import { Badge, EmptyState } from '@/components/ui';
import { apiFetch } from '@/lib/api-client';
import { WorkerMobileBottomNav } from '@/components/navigation/MobilePortalNav';

export default function WorkerEarningsPage() {
  const [earnings, setEarnings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    async function fetchEarnings() {
      try {
        const data = await apiFetch<any>('/api/v1/finos/earnings/me');
        setEarnings(data?.earnings || null);
      } catch (err: any) {
        setErrorMsg(err?.message || 'Unable to load earnings ledger right now.');
      } finally {
        setLoading(false);
      }
    }
    fetchEarnings();
  }, []);

  const totalPaise = earnings?.totalEarningsPaise ?? 0;
  const pendingPaise = earnings?.pendingPayoutPaise ?? 0;
  const totalRupees = (totalPaise / 100).toFixed(2);
  const pendingRupees = (pendingPaise / 100).toFixed(2);
  const transactions = Array.isArray(earnings?.transactions) ? earnings.transactions : [];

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
              <h1 className="text-base font-bold text-slate-900">FinOS Worker Earnings</h1>
              <Badge variant="emerald" size="sm">0% Commission</Badge>
            </div>
            <p className="text-xs text-slate-500">
              Atomic integer-paise ledger • Direct payout settlement
            </p>
          </div>
        </div>

        <Link href="/worker/dashboard" className="text-xs text-slate-600 hover:text-slate-900 font-bold">
          Dashboard
        </Link>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {errorMsg && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900">
            {errorMsg}
          </div>
        )}

        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Total Confirmed Earnings
            </span>
            <div className="text-2xl font-black text-slate-900 mt-1">₹{totalRupees}</div>
            <p className="text-[11px] text-emerald-700 font-semibold mt-1">
              {totalPaise.toLocaleString()} Indian Paise
            </p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Pending Payable
            </span>
            <div className="text-2xl font-black text-emerald-700 mt-1">₹{pendingRupees}</div>
            <p className="text-[11px] text-slate-500 mt-1">Released after verified attendance</p>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">
              Platform Commission
            </span>
            <div className="text-2xl font-black text-slate-900 mt-1">₹0.00</div>
            <p className="text-[11px] text-emerald-700 font-semibold mt-1">
              0.00% Zero-Worker-Commission Invariant
            </p>
          </div>
        </div>

        {/* Transaction Ledger */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h2 className="text-base font-bold text-slate-900">Shift Earnings Ledger</h2>
              <p className="text-xs text-slate-500">Entries derived from verified backend attendance records</p>
            </div>
            <Badge variant="neutral" size="sm">Integer Paise</Badge>
          </div>

          {loading ? (
            <p className="text-xs text-slate-500 py-6 text-center">Loading earnings ledger...</p>
          ) : transactions.length === 0 ? (
            <EmptyState
              icon={DollarSign}
              title="No Recorded Earnings Yet"
              description="Complete an assigned shift with verified attendance to view payable and settled wages here. New accounts start with ₹0.00."
            />
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {transactions.map((tx: any) => (
                <div key={tx.id} className="py-3 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900">Assignment #{tx.assignmentId}</span>
                    <p className="text-slate-500 text-[11px]">
                      {tx.hours} hrs • {tx.date ? new Date(tx.date).toLocaleDateString() : 'Verified'}
                    </p>
                  </div>
                  <div className="text-right">
                    <div className="font-black text-slate-900">₹{((tx.amountPaise || 0) / 100).toFixed(2)}</div>
                    <span className="text-[10px] text-emerald-700 font-bold uppercase">{tx.status}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2 text-xs">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" /> Payout Configuration Status
          </h3>
          <p className="text-slate-600">
            Live bank/UPI disbursements require verified payout provider configuration and beneficiary consent. Zero commission is ever deducted from agreed worker wages.
          </p>
        </div>
      </main>

      <WorkerMobileBottomNav />
    </div>
  );
}
