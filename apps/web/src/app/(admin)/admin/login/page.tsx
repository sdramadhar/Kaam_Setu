import React from 'react';
import Link from 'next/link';
import { ShieldCheck, Lock } from 'lucide-react';

export default function AdminLoginPage() {
  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-900 font-black text-xl flex items-center justify-center mx-auto shadow-md">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-2xl font-black tracking-tight text-white">Administrator Access</h2>
        <p className="mt-1 text-xs text-slate-400">Kaam Setu Command Center & RBAC Gateway</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-800 py-8 px-4 shadow-xl sm:rounded-xl sm:px-10 border border-slate-700">
          <form className="space-y-5" action="/admin/dashboard">
            <div>
              <label htmlFor="adminEmail" className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Administrator Email
              </label>
              <input
                type="email"
                name="adminEmail"
                id="adminEmail"
                defaultValue="founder@kaamsetu.in"
                className="mt-1.5 block w-full px-3 py-2.5 bg-slate-900 border border-slate-600 rounded-md shadow-sm text-white focus:ring-amber-500 focus:border-amber-500 sm:text-sm font-medium"
                required
              />
            </div>

            <div>
              <label htmlFor="adminPassword" className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Password / MFA Key
              </label>
              <input
                type="password"
                name="adminPassword"
                id="adminPassword"
                defaultValue="AdminSecret@713076"
                className="mt-1.5 block w-full px-3 py-2.5 bg-slate-900 border border-slate-600 rounded-md shadow-sm text-white focus:ring-amber-500 focus:border-amber-500 sm:text-sm font-mono"
                required
              />
            </div>

            <button
              type="submit"
              className="w-full flex justify-center items-center gap-2 py-2.5 px-4 border border-transparent rounded-md shadow-md text-sm font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition"
            >
              <Lock className="w-4 h-4" /> Authenticate & Access Admin Center
            </button>
          </form>

          <div className="mt-6 border-t border-slate-700/60 pt-4 text-center">
            <p className="text-[11px] text-slate-400">
              Accounts provisioned via secure bootstrap CLI only. Public registration disabled.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
