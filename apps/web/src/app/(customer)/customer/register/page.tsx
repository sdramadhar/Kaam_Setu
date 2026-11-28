'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building, ArrowLeft, ShieldCheck } from 'lucide-react';

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState('INDIVIDUAL');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !phone) return;
    setSubmitted(true);
    const profile = {
      name,
      company: company || 'Individual Contractor',
      phone,
      type,
      role: 'CUSTOMER',
      registeredAt: new Date().toISOString(),
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem('kaamsetu_customer_profile', JSON.stringify(profile));
      localStorage.setItem('kaamsetu_role', 'CUSTOMER');
    }
    setTimeout(() => {
      router.push('/customer/dashboard');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center gap-2 text-emerald-800 text-sm font-semibold mb-6 hover:text-emerald-900">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <div className="w-12 h-12 bg-blue-800 rounded-xl flex items-center justify-center text-white mx-auto shadow-md">
          <Building className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-center text-3xl font-extrabold text-slate-900">
          Employer / Contractor Setup
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Hire verified skilled trade professionals on demand.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm rounded-2xl border border-slate-200 sm:px-10">
          {submitted ? (
            <div className="text-center py-6">
              <ShieldCheck className="w-12 h-12 text-blue-600 mx-auto animate-bounce mb-3" />
              <h3 className="text-lg font-bold text-slate-900">Employer Account Ready!</h3>
              <p className="text-sm text-slate-600 mt-1">Configuring your work dispatch center...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700">Contact Person Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Company / Organization (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Apex Infra Projects"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Mobile Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Account Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="INDIVIDUAL">Homeowner / Individual</option>
                  <option value="CONTRACTOR">Independent Contractor</option>
                  <option value="ENTERPRISE">Construction / Commercial Enterprise</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-800 hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Create Account & Go to Dashboard
              </button>

              <div className="text-center mt-4">
                <Link href="/customer/login" className="text-xs text-blue-700 font-semibold hover:underline">
                  Already have an account? Sign in
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
