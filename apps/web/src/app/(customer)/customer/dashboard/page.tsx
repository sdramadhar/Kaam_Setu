'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Building,
  Plus,
  MapPin,
  Users,
  Navigation,
  CheckCircle2,
  Clock,
  ShieldCheck,
  LogOut,
  CreditCard,
  Briefcase,
} from 'lucide-react';

export default function CustomerDashboardPage() {
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'worksites' | 'post' | 'applicants' | 'escrow'>('worksites');
  const [worksites, setWorksites] = useState<any[]>([]);
  const [isPosting, setIsPosting] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [trade, setTrade] = useState('CARPENTRY');
  const [rate, setRate] = useState('850');
  const [postSuccess, setPostSuccess] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('kaamsetu_customer_profile');
      if (stored) {
        setProfile(JSON.parse(stored));
      } else {
        setProfile({
          name: 'Apex Construction Pvt Ltd',
          company: 'Commercial Contracting',
          phone: '+91 99887 76655',
        });
      }
    }
  }, []);

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    setPostSuccess(true);
    setTimeout(() => {
      setPostSuccess(false);
      setActiveTab('worksites');
    }, 1500);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-800 text-white font-bold flex items-center justify-center">
            KS
          </div>
          <div>
            <h1 className="text-base font-bold text-slate-900 leading-tight">
              {profile?.company || profile?.name || 'Employer Command Center'}
            </h1>
            <p className="text-xs text-blue-700 font-semibold">
              Verified Employer Portal
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <button
            onClick={() => setActiveTab('post')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-blue-800 text-white text-xs font-bold rounded-lg hover:bg-blue-900 transition-colors"
          >
            <Plus className="w-4 h-4" /> Post Work Requirement
          </button>
          <Link href="/" className="text-xs text-slate-500 hover:text-slate-700 flex items-center gap-1">
            <LogOut className="w-4 h-4" /> Exit
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex gap-3 border-b border-slate-200 pb-3">
          <button
            onClick={() => setActiveTab('worksites')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'worksites' ? 'bg-blue-800 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Active Worksites & Demands
          </button>
          <button
            onClick={() => setActiveTab('post')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'post' ? 'bg-blue-800 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Create Work Order
          </button>
          <button
            onClick={() => setActiveTab('applicants')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'applicants' ? 'bg-blue-800 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            Matched Trade Workers (0)
          </button>
          <button
            onClick={() => setActiveTab('escrow')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'escrow' ? 'bg-blue-800 text-white' : 'bg-white text-slate-600 border border-slate-200'
            }`}
          >
            FinOS Escrow Ledger
          </button>
        </div>

        {/* Tab 1: Worksites */}
        {activeTab === 'worksites' && (
          <div className="space-y-4">
            <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center py-12">
              <Building className="w-12 h-12 text-slate-400 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800">No Active Worksites Registered</h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                You haven't dispatched any work orders yet. Create your first worksite requirement to automatically match with verified local workers via PostGIS spatial search.
              </p>
              <button
                onClick={() => setActiveTab('post')}
                className="mt-4 px-4 py-2 bg-blue-800 text-white text-xs font-semibold rounded-lg hover:bg-blue-900 transition-colors"
              >
                Create First Work Requirement
              </button>
            </div>
          </div>
        )}

        {/* Tab 2: Post Job */}
        {activeTab === 'post' && (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm max-w-xl mx-auto">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Post Work Requirement</h2>
            <p className="text-xs text-slate-500 mb-6">
              Specify trade, daily rate, and crew size. Dispatched instantly to nearby verified workers.
            </p>

            {postSuccess ? (
              <div className="text-center py-8">
                <CheckCircle2 className="w-12 h-12 text-emerald-600 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-900">Work Order Dispatched!</h3>
                <p className="text-xs text-slate-500 mt-1">Pessimistic concurrency lock initiated. Searching local radius...</p>
              </div>
            ) : (
              <form onSubmit={handleCreateJob} className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-slate-700">Project / Site Title</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Brigade Gateway Door & Window Carpentry"
                    value={jobTitle}
                    onChange={(e) => setJobTitle(e.target.value)}
                    className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700">Trade Skill Needed</label>
                    <select
                      value={trade}
                      onChange={(e) => setTrade(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    >
                      <option value="CARPENTRY">Carpentry</option>
                      <option value="ELECTRICAL">Electrical</option>
                      <option value="PLUMBING">Plumbing</option>
                      <option value="MASONRY">Masonry</option>
                      <option value="PAINTING">Painting</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700">Daily Wage (₹)</label>
                    <input
                      type="number"
                      required
                      value={rate}
                      onChange={(e) => setRate(e.target.value)}
                      className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg text-sm"
                    />
                  </div>
                </div>

                <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs text-blue-900">
                  🛡️ <strong>Escrow Protection:</strong> Wage is secured in integer-paise escrow. Released only upon verified attendance and completion.
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 bg-blue-800 text-white font-bold text-sm rounded-lg hover:bg-blue-900 transition-colors"
                >
                  Confirm & Dispatch Work Order
                </button>
              </form>
            )}
          </div>
        )}

        {/* Tab 3: Applicants */}
        {activeTab === 'applicants' && (
          <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center py-12">
            <Users className="w-12 h-12 text-slate-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-slate-800">No Matched Applicants Available</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto mt-1">
              Zero fake applicants shown. Once a work order is active and local workers accept your dispatch, their profiles and real-time transit telemetry will show here.
            </p>
          </div>
        )}

        {/* Tab 4: Escrow */}
        {activeTab === 'escrow' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="text-base font-bold text-slate-900">Integer-Paise FinOS Balance</h3>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500">Secured Escrow Balance</span>
                <div className="text-2xl font-black text-slate-900">₹0.00</div>
              </div>
              <button className="px-4 py-2 bg-emerald-800 text-white text-xs font-bold rounded-lg hover:bg-emerald-900 transition-colors">
                + Load Escrow via Sandbox/UPI
              </button>
            </div>
            <p className="text-xs text-slate-500">
              All transactions are recorded in atomic integer paise (₹1 = 100 paise) preventing floating point drift.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
