import React from 'react';

export default function GlobalLoading() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4 font-sans text-slate-700">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white font-black flex items-center justify-center animate-pulse">
          KS
        </div>
        <p className="text-xs font-semibold text-slate-500">Loading Kaam Setu...</p>
      </div>
    </div>
  );
}
