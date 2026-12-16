import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Shield } from 'lucide-react';

export default function PrivacyPage() {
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
            <Shield className="w-8 h-8" />
            <h1 className="text-3xl font-extrabold text-slate-900">Privacy Policy</h1>
          </div>
          <p className="text-sm text-slate-500">Last updated: November 2026</p>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">1. Worker Geoprivacy Guarantee</h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Kaam Setu enforces a strict Worker Geoprivacy Protocol. The exact home latitude and longitude of any registered worker is never rendered on public maps or exposed to unauthorized parties. The platform introduces an intentional 300m–500m spatial jitter to safeguard worker personal residences.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">2. Identity & Verification Data</h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Worker identity verification metadata and personal phone numbers are protected using salted PBKDF2 password hashing for administrative credentials, SHA-256 hashed OTP and session tokens, strict role-based API access controls, and database access isolation.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">3. Live Worksite Telemetry</h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Live transit tracking telemetry is only activated when an assignment is in active status (transit to worksite). Tracking terminates automatically once the worker checks in via the HMAC worksite QR code.
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="text-xl font-bold text-slate-900">4. Zero Commercial Data Sale</h2>
            <p className="text-slate-600 leading-relaxed text-sm">
              Kaam Setu does not sell, lease, or monetize worker or employer personal information to third-party ad networks or brokers.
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
