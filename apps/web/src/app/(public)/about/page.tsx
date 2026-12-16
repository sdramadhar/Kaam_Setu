import React from 'react';
import Link from 'next/link';
import { ArrowLeft, CheckCircle2, Shield, Users, MapPin, Award } from 'lucide-react';

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-emerald-800 font-bold hover:text-emerald-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/worker/login" className="text-sm font-semibold text-emerald-800 hover:text-emerald-900">
              Worker Portal
            </Link>
            <Link href="/customer/login" className="text-sm font-semibold px-4 py-2 bg-emerald-800 text-white rounded-lg hover:bg-emerald-900 transition-colors">
              Employer Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            Our Mission & Governance
          </span>
          <h1 className="text-4xl font-extrabold text-slate-900 mt-4 tracking-tight">
            Connecting Skills. Creating Livelihoods.
          </h1>
          <p className="text-lg text-slate-600 mt-3 max-w-2xl mx-auto">
            काम सेतु / ಕೆಲಸ ಸೇತು is India&apos;s dedicated zero-commission workforce platform, engineered to empower daily-wage tradespeople and connect them directly with verified employers.
          </p>
        </div>

        <div className="space-y-8">
          <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Users className="w-6 h-6 text-emerald-700" />
              The Core Problem We Solve
            </h2>
            <p className="text-slate-600 leading-relaxed mb-4">
              India has over 400 million informal and skilled trade workers—carpenters, electricians, masons, painters, and plumbers—who rely on physical labor nakas or exploitative middlemen taking up to 30% of their daily earnings.
            </p>
            <p className="text-slate-600 leading-relaxed">
              At the same time, homeowners, contractors, and commercial builders struggle with unverified labor, unpredictable arrival times, lack of digital agreements, and zero transparency.
            </p>
          </section>

          <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Shield className="w-6 h-6 text-emerald-700" />
              Our Non-Negotiable Principles
            </h2>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="font-bold text-emerald-900 mb-1">0% Worker Commission</div>
                <div className="text-sm text-emerald-800">Every rupee earned by a trade worker belongs to them. Workers never pay to get jobs or withdraw earnings.</div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="font-bold text-emerald-900 mb-1">Pessimistic Concurrency</div>
                <div className="text-sm text-emerald-800">Database-enforced locks guarantee workers are never double-booked, eliminating no-show disputes.</div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="font-bold text-emerald-900 mb-1">Worker Geoprivacy</div>
                <div className="text-sm text-emerald-800">Exact home locations are never exposed on public maps; an intentional 300m–500m jitter is applied.</div>
              </div>
              <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100">
                <div className="font-bold text-emerald-900 mb-1">Integer-Paise FinOS</div>
                <div className="text-sm text-emerald-800">Eliminates floating-point rounding errors across all escrow, payout, and attendance ledgers.</div>
              </div>
            </div>
          </section>

          <section className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
            <h2 className="text-2xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Award className="w-6 h-6 text-emerald-700" />
              Languages Supported
            </h2>
            <p className="text-slate-600 leading-relaxed">
              Kaam Setu natively supports English, Hindi (हिन्दी), and Kannada (ಕನ್ನಡ), with voice-first copilots and low-literacy iconographic UI to ensure complete accessibility regardless of educational background.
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
