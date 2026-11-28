'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, Lock, ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (!email || !password) {
      setErrorMessage('Administrator email and password required.');
      return;
    }
    setIsLoading(true);
    try {
      const res = await fetch('/api/v1/auth/admin/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Authentication rejected.');
      }
      if (typeof window !== 'undefined') {
        localStorage.setItem('kaamsetu_accessToken', data.tokens.accessToken);
        localStorage.setItem('kaamsetu_role', 'SUPER_ADMIN');
        if (data.user) {
          localStorage.setItem('kaamsetu_admin_user', JSON.stringify(data.user));
        }
      }
      router.push('/admin/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Invalid administrative credentials.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans text-white">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
        <div className="w-12 h-12 rounded-xl bg-amber-500 text-slate-900 font-black text-xl flex items-center justify-center mx-auto shadow-md">
          <ShieldCheck className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-center text-2xl font-black tracking-tight text-white">
          Administrator Command Center
        </h2>
        <p className="mt-1 text-center text-xs text-slate-400">
          Strict PBKDF2-HMAC-SHA512 Cryptographic Gateway
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-slate-800 py-8 px-5 shadow-2xl rounded-2xl border border-slate-700 sm:px-10">
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/20 border border-red-500/40 flex items-start gap-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              <span>{errorMessage}</span>
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-5">
            <div>
              <label htmlFor="adminEmail" className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Administrator Email
              </label>
              <input
                type="email"
                id="adminEmail"
                name="adminEmail"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. founder@kaamsetu.in"
                className="mt-1.5 block w-full px-3.5 py-2.5 bg-slate-900 border border-slate-600 rounded-lg shadow-sm text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm font-medium"
                required
              />
            </div>

            <div>
              <label htmlFor="adminPassword" className="block text-xs font-bold uppercase tracking-wider text-slate-300">
                Password / Secure Passphrase
              </label>
              <input
                type="password"
                id="adminPassword"
                name="adminPassword"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="mt-1.5 block w-full px-3.5 py-2.5 bg-slate-900 border border-slate-600 rounded-lg shadow-sm text-white focus:ring-2 focus:ring-amber-500 focus:border-amber-500 text-sm font-mono"
                required
              />
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg shadow-md text-sm font-bold text-slate-950 bg-amber-500 hover:bg-amber-400 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-500 transition disabled:opacity-60"
            >
              {isLoading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Verifying Credentials...
                </>
              ) : (
                <>
                  <Lock className="w-4 h-4" /> Authenticate & Access Admin Center
                </>
              )}
            </button>
          </form>

          <div className="mt-6 border-t border-slate-700/60 pt-4 text-center">
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Administrative credentials are managed exclusively via the secure offline CLI tool (<code>scripts/bootstrap-admin.ts</code>). Public administrative registration is permanently disabled.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
