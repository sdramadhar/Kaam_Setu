import React from 'react';
import Link from 'next/link';

export default function CustomerLoginPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <div className="w-12 h-12 rounded-xl bg-emerald-900 text-white font-bold text-xl flex items-center justify-center mx-auto shadow-md">
          KS
        </div>
        <h2 className="mt-4 text-2xl font-black text-slate-900 tracking-tight">Customer & Employer Portal</h2>
        <p className="mt-1 text-sm text-slate-600">Hire Verified Skilled Tradespeople Hyperlocally</p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-4 shadow sm:rounded-xl sm:px-10 border border-slate-200">
          <form className="space-y-5" action="/customer/dashboard">
            <div>
              <label htmlFor="customerPhone" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Mobile Number or Email
              </label>
              <input
                type="text"
                name="customerPhone"
                id="customerPhone"
                defaultValue="9845098765"
                className="mt-1.5 block w-full px-3 py-2.5 border border-slate-300 rounded-md shadow-sm focus:ring-emerald-700 focus:border-emerald-700 sm:text-sm font-medium"
                placeholder="Mobile number or company email"
                required
              />
            </div>

            <div>
              <label htmlFor="customerOtp" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                Verification Code / OTP
              </label>
              <input
                type="text"
                name="customerOtp"
                id="customerOtp"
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
              Sign In to Employer Dashboard
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-slate-600">
              Need to hire workers for your project?{' '}
              <Link href="/customer/register" className="font-bold text-emerald-800 hover:text-emerald-900">
                Create Employer Account
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
