import React from 'react';
import Link from 'next/link';

export default function WorkerLoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 rounded-xl bg-emerald-800 text-white font-bold text-xl flex items-center justify-center mx-auto shadow-md">
          KS
        </div>
        <h2 className="mt-4 text-2xl font-black text-slate-900 tracking-tight">Worker Portal Login</h2>
        <p className="mt-1 text-sm text-slate-600">कामगार लॉगिन • ಕಾರ್ಮಿಕ ಲಾಗಿನ್</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-xl sm:px-10 border border-slate-200">
          <form className="space-y-5" action="/worker/dashboard">
            <div>
              <label htmlFor="phone" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Mobile Number (मोबाइल नंबर)
              </label>
              <div className="mt-1.5 flex rounded-md shadow-sm">
                <span className="inline-flex items-center px-3 rounded-l-md border border-r-0 border-slate-300 bg-slate-100 text-slate-600 text-sm font-semibold">
                  +91
                </span>
                <input
                  type="tel"
                  name="phone"
                  id="phone"
                  defaultValue="9845012345"
                  className="flex-1 min-w-0 block w-full px-3 py-2.5 rounded-none rounded-r-md border border-slate-300 focus:ring-emerald-700 focus:border-emerald-700 sm:text-sm font-medium"
                  placeholder="10-digit mobile"
                  required
                />
              </div>
            </div>

            <div>
              <label htmlFor="otp" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                OTP (वन-टाइम पासवर्ड)
              </label>
              <input
                type="text"
                name="otp"
                id="otp"
                defaultValue="777888"
                className="mt-1.5 block w-full px-3 py-2.5 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-700 focus:border-emerald-700 sm:text-sm font-mono"
                placeholder="6-digit OTP"
                required
              />
              <p className="mt-1 text-[11px] text-slate-500">Dev Sandbox OTP: 777888</p>
            </div>

            <button
              type="submit"
              className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-md shadow-sm text-sm font-bold text-white bg-emerald-800 hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-700 transition"
            >
              Verify & Enter Worker Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-slate-600">
              New worker?{' '}
              <Link href="/worker/register" className="font-bold text-emerald-800 hover:text-emerald-900">
                Register here (निःशुल्क पंजीकरण)
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
