import React from 'react';
import Link from 'next/link';
import { SearchX, Home, ArrowLeft } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-900">
      <div className="max-w-md w-full bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto">
          <SearchX className="w-6 h-6" />
        </div>
        <h1 className="text-lg font-black text-slate-900">Page Not Found (404)</h1>
        <p className="text-xs text-slate-600 leading-relaxed">
          The page or resource you requested does not exist or may have moved.
        </p>
        <div className="flex gap-3 pt-2">
          <Link
            href="/"
            className="flex-1 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"
          >
            <Home className="w-4 h-4" /> Home Page
          </Link>
          <Link
            href="/find-workers"
            className="flex-1 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5"
          >
            <ArrowLeft className="w-4 h-4" /> Find Workers
          </Link>
        </div>
      </div>
    </div>
  );
}
