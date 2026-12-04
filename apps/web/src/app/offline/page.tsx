'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { WifiOff, RefreshCw, PhoneCall, BookOpen, ShieldAlert, Home, ArrowRight } from 'lucide-react';

export default function OfflineFallbackPage() {
  const [checking, setChecking] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleRetryConnection = async () => {
    setChecking(true);
    setStatusMessage('');
    try {
      const res = await fetch('/api/v1/health', { cache: 'no-store' });
      if (res.ok) {
        window.location.href = '/';
        return;
      }
      setStatusMessage('Backend returned an unavailable status. Please try again shortly.');
    } catch {
      setStatusMessage('Still offline. Please check mobile data or Wi-Fi connectivity.');
    } finally {
      setChecking(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col items-center justify-center p-4 font-sans">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6 text-center">
        <div className="w-14 h-14 rounded-2xl bg-amber-100 text-amber-800 flex items-center justify-center mx-auto">
          <WifiOff className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <span className="inline-block text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-100 text-amber-900">
            Offline Mode • ऑफ़लाइन • ಆಫ್‌ಲೈನ್
          </span>
          <h1 className="text-xl font-black text-slate-900">You Are Currently Offline</h1>
          <p className="text-xs text-slate-600 leading-relaxed">
            Kaam Setu cannot reach the server right now. Any saved drafts in your local sync queue remain safe and will synchronize automatically once connectivity returns.
          </p>
        </div>

        {statusMessage && (
          <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-900">
            {statusMessage}
          </div>
        )}

        <button
          onClick={handleRetryConnection}
          disabled={checking}
          className="w-full py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
          {checking ? 'Checking Connection...' : 'Retry Connection'}
        </button>

        {/* Emergency Access Regardless of Network */}
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-left space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-red-900">
            <ShieldAlert className="w-4 h-4 text-red-600" />
            Offline Emergency Access (No Internet Needed)
          </div>
          <p className="text-[11px] text-red-800">
            If you are in danger at a worksite, dial national emergency services directly via mobile network:
          </p>
          <div className="flex gap-2 pt-1">
            <a
              href="tel:112"
              className="flex-1 py-2 bg-red-600 text-white font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 hover:bg-red-700"
            >
              <PhoneCall className="w-3.5 h-3.5" /> Call 112
            </a>
            <a
              href="tel:1091"
              className="flex-1 py-2 bg-white border border-red-300 text-red-800 font-bold text-xs rounded-lg flex items-center justify-center gap-1.5 hover:bg-red-100"
            >
              <PhoneCall className="w-3.5 h-3.5" /> Women 1091
            </a>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-4 text-left space-y-2 text-xs">
          <p className="font-bold text-slate-700">Available Offline Reference:</p>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/worker/safety"
              className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-800 font-semibold flex items-center justify-between"
            >
              <span>Safety Guide</span>
              <ArrowRight className="w-3.5 h-3.5 text-slate-400" />
            </Link>
            <Link
              href="/"
              className="p-2.5 bg-slate-50 hover:bg-slate-100 rounded-xl border border-slate-200 text-slate-800 font-semibold flex items-center justify-between"
            >
              <span>Home Page</span>
              <Home className="w-3.5 h-3.5 text-slate-400" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
