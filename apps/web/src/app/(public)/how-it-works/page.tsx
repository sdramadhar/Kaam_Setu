import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Search, CheckCircle, Navigation, ShieldCheck, QrCode } from 'lucide-react';

export default function HowItWorksPage() {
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
            Transparent Workflow
          </span>
          <h1 className="text-4xl font-extrabold text-slate-900 mt-4 tracking-tight">
            How Kaam Setu Works
          </h1>
          <p className="text-lg text-slate-600 mt-3 max-w-2xl mx-auto">
            From instant hyperlocal matching to tamper-proof attendance and instant bank payouts.
          </p>
        </div>

        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* For Workers */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <div className="bg-emerald-800 text-white text-xs font-bold uppercase px-3 py-1 rounded-full w-fit mb-4">
              For Trade Workers
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Start Earning With 0% Cut</h2>
            <div className="space-y-6 flex-1">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">1</div>
                <div>
                  <h3 className="font-semibold text-slate-900">Simple Mobile Registration</h3>
                  <p className="text-sm text-slate-600 mt-1">Sign in with your phone number and OTP. Select your trade, skills, and daily wage expectations.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">2</div>
                <div>
                  <h3 className="font-semibold text-slate-900">Receive Direct Job Alerts</h3>
                  <p className="text-sm text-slate-600 mt-1">Get instant alerts for verified jobs nearby. View exact site locations, wages, and start times.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center shrink-0">3</div>
                <div>
                  <h3 className="font-semibold text-slate-900">Check In & Get Paid Directly</h3>
                  <p className="text-sm text-slate-600 mt-1">Scan worksite QR code with tamper-proof HMAC verification. Payments credit directly to your UPI/Bank account.</p>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100">
              <Link href="/worker/register" className="block text-center w-full py-3 bg-emerald-800 text-white font-semibold rounded-xl hover:bg-emerald-900 transition-colors">
                Register as a Worker
              </Link>
            </div>
          </div>

          {/* For Employers */}
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm flex flex-col">
            <div className="bg-blue-800 text-white text-xs font-bold uppercase px-3 py-1 rounded-full w-fit mb-4">
              For Employers & Contractors
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-6">Hire Verified Talent In Minutes</h2>
            <div className="space-y-6 flex-1">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center shrink-0">1</div>
                <div>
                  <h3 className="font-semibold text-slate-900">Post Job or Demand</h3>
                  <p className="text-sm text-slate-600 mt-1">Specify trade skill, crew size, location, and daily rate. Set start times and duration.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center shrink-0">2</div>
                <div>
                  <h3 className="font-semibold text-slate-900">Automated Spatial Matching</h3>
                  <p className="text-sm text-slate-600 mt-1">PostGIS matching connects you to the closest verified workers with zero double-booking risk.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-800 font-bold flex items-center justify-center shrink-0">3</div>
                <div>
                  <h3 className="font-semibold text-slate-900">Live Control Tower & Escrow</h3>
                  <p className="text-sm text-slate-600 mt-1">Monitor worker transit and on-site arrival live. Funds stay protected in escrow until job completion.</p>
                </div>
              </div>
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100">
              <Link href="/customer/register" className="block text-center w-full py-3 bg-blue-800 text-white font-semibold rounded-xl hover:bg-blue-900 transition-colors">
                Post Work as Employer
              </Link>
            </div>
          </div>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Kaam Setu. All rights reserved. Connecting Skills. Creating Livelihoods.
      </footer>
    </div>
  );
}
