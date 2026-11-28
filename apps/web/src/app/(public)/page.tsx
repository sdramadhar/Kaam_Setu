import React from 'react';
import Link from 'next/link';
import {
  Briefcase,
  ShieldCheck,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  Users,
  CheckCircle,
  HelpCircle,
} from 'lucide-react';

export default function PublicHomePage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* 1. Top Public Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between shadow-sm">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-emerald-800 flex items-center justify-center text-white font-bold shadow-md">
            KS
          </div>
          <div>
            <h1 className="text-xl font-black tracking-tight text-emerald-900 leading-none">Kaam Setu</h1>
            <p className="text-[11px] font-medium text-slate-500">काम सेतु • ಕೆಲಸ ಸೇತು</p>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600">
          <Link href="/services" className="hover:text-emerald-800 transition">Services</Link>
          <Link href="/how-it-works" className="hover:text-emerald-800 transition">How It Works</Link>
          <Link href="/about" className="hover:text-emerald-800 transition">About</Link>
          <Link href="/help" className="hover:text-emerald-800 transition">Help</Link>
        </nav>

        <div className="flex items-center gap-2.5">
          <Link
            href="/customer/login"
            className="px-3.5 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-md transition"
          >
            Customer Login
          </Link>
          <Link
            href="/worker/login"
            className="px-3.5 py-1.5 text-xs font-semibold text-white bg-emerald-800 hover:bg-emerald-900 rounded-md transition shadow"
          >
            Worker Login
          </Link>
        </div>
      </header>

      {/* 2. Hero Section */}
      <main className="flex-1">
        <section className="bg-gradient-to-b from-emerald-50/60 to-white px-4 lg:px-8 py-16 lg:py-24 max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-bold mb-6">
            <Sparkles className="w-3.5 h-3.5" /> Connecting Verified Skills with Hyperlocal Opportunities
          </div>

          <h2 className="text-4xl lg:text-6xl font-black text-slate-900 tracking-tight max-w-3xl mx-auto leading-tight">
            Fair Livelihoods. <br />
            <span className="text-emerald-800">Reliable Daily Workforce.</span>
          </h2>

          <p className="mt-5 text-base lg:text-lg text-slate-600 max-w-2xl mx-auto">
            The direct hyperlocal bridge connecting skilled informal tradespeople with homeowners, builders, and commercial projects across urban India. Zero worker deductions, guaranteed.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/customer/register"
              className="w-full sm:w-auto px-6 py-3.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg shadow-lg flex items-center justify-center gap-2 transition"
            >
              Find a Skilled Worker <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/worker/register"
              className="w-full sm:w-auto px-6 py-3.5 bg-white hover:bg-slate-50 text-slate-800 border-2 border-slate-300 font-bold rounded-lg shadow-sm flex items-center justify-center gap-2 transition"
            >
              Join as a Daily Worker (Free)
            </Link>
          </div>
        </section>

        {/* 3. Value Props Grid */}
        <section className="px-4 lg:px-8 py-12 max-w-6xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">0% Worker Commission</h3>
              <p className="text-sm text-slate-600 mt-2">
                Workers take home 100% of their earned wages. No arbitrary end-of-day cuts or exploitative middleman fees.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <MapPin className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Hyperlocal Spatial Matching</h3>
              <p className="text-sm text-slate-600 mt-2">
                Discover nearby job opportunities within walking or bus commute distance, cutting unproductive travel hours.
              </p>
            </div>

            <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
              <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Digital Attendance & 1.5x Overtime</h3>
              <p className="text-sm text-slate-600 mt-2">
                Dynamic QR attendance check-in with transparent overtime calculations in integer paise.
              </p>
            </div>
          </div>
        </section>

        {/* 4. Supported Trade Categories */}
        <section className="bg-slate-100/70 px-4 lg:px-8 py-14 border-y border-slate-200">
          <div className="max-w-6xl mx-auto">
            <h3 className="text-2xl font-black text-slate-900 text-center mb-8">Verified Trade Categories</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4 text-center">
              {[
                { trade: 'Masonry', native: 'राजमिस्त्री • ಮೇಸ್ತ್ರಿ' },
                { trade: 'Carpentry', native: 'बढ़ई • ಬಡಗಿ' },
                { trade: 'Plumbing', native: 'प्लंबर • ಪ್ಲಂಬರ್' },
                { trade: 'Electrical', native: 'इलेक्ट्रीशियन • ಎಲೆಕ್ಟ್ರಿಷಿಯನ್' },
                { trade: 'Painting', native: 'पेंटर • ಪೇಂಟರ್' },
                { trade: 'General Helper', native: 'मजदूर • ಸಹಾಯಕ' },
              ].map((item, idx) => (
                <div key={idx} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
                  <div className="font-bold text-slate-900 text-sm">{item.trade}</div>
                  <div className="text-[11px] text-slate-500 mt-1">{item.native}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* 5. Professional Footer */}
      <footer className="bg-slate-900 text-slate-400 px-4 lg:px-8 py-10 text-xs">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-emerald-700 text-white font-bold flex items-center justify-center text-xs">
              KS
            </div>
            <span className="font-bold text-white text-sm">Kaam Setu</span>
            <span className="text-slate-500">• Connecting Skills. Creating Livelihoods.</span>
          </div>

          <div className="flex items-center gap-6">
            <Link href="/privacy" className="hover:text-white transition">Privacy Policy (DPDP 2023)</Link>
            <Link href="/terms" className="hover:text-white transition">Terms of Service</Link>
            <Link href="/help" className="hover:text-white transition">Help & Grievance</Link>
            <Link href="/admin/login" className="hover:text-emerald-400 transition font-semibold">Admin Access</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
