import React from 'react';
import Link from 'next/link';
import { ArrowLeft, FileText } from 'lucide-react';

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-emerald-800 font-bold hover:text-emerald-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 max-w-3xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="bg-white p-8 sm:p-12 rounded-2xl border border-slate-200 shadow-sm space-y-6">
          <div className="flex items-center gap-3 text-emerald-800 mb-2">
            <FileText className="w-8 h-8" />
            <h1 className="text-3xl font-extrabold text-slate-900">Terms of Service</h1>
          </div>
          <p className="text-sm text-slate-500">Last updated: November 2026</p>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">1. Zero-Commission Worker Invariant</h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Kaam Setu operates on a zero-commission policy for workers. 100% of the agreed wage rate is disbursed directly to the worker upon legitimate completion of the work agreement and attendance validation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">2. Escrow & Milestone Release</h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Employers agree to fund the escrow account in integer paise before dispatching jobs. Disputed disbursements are arbitrated by platform governance under Indian contract and labor statutes.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">3. Pessimistic Booking & No-Show Policy</h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Once an offer is accepted by a worker, the calendar lock prevents overlapping bookings. Workers and employers who repeatedly breach arrival confirmations are subject to badge revocation and platform suspension.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">4. Workplace Safety & Compliance</h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Employers must provide safe working conditions and appropriate Personal Protective Equipment (PPE) for construction, electrical, and hazardous trades.
            </p>
          </section>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Kaam Setu. All rights reserved. Connecting Skills. Creating Livelihoods.
      </footer>
    </div>
  );
}
