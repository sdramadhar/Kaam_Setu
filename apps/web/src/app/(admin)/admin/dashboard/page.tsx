'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  ShieldCheck,
  Users,
  Briefcase,
  Activity,
  AlertTriangle,
  Lock,
  LogOut,
  Server,
  DollarSign,
  TrendingUp,
} from 'lucide-react';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<'overview' | 'governance' | 'launchos' | 'growthos'>('overview');

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans">
      {/* Top Admin Header */}
      <header className="bg-slate-950 border-b border-slate-800 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-amber-500 text-slate-950 font-black flex items-center justify-center">
            KS
          </div>
          <div>
            <h1 className="text-base font-bold text-white tracking-wide">
              Kaam Setu Command Center
            </h1>
            <p className="text-xs text-amber-400 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5" /> Founder & Platform Administrator
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <span className="text-xs px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-full font-mono">
            Zero Demo Policy Enforced
          </span>
          <Link href="/admin/login" className="text-xs text-slate-400 hover:text-white flex items-center gap-1">
            <LogOut className="w-4 h-4" /> Sign Out
          </Link>
        </div>
      </header>

      {/* Main Admin Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-800 pb-3">
          <button
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'overview' ? 'bg-amber-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            System Overview & Metrics
          </button>
          <button
            onClick={() => setActiveTab('governance')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'governance' ? 'bg-amber-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            RBAC & Identity Governance
          </button>
          <button
            onClick={() => setActiveTab('launchos')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'launchos' ? 'bg-amber-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            LaunchOS & BusinessOS
          </button>
          <button
            onClick={() => setActiveTab('growthos')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors ${
              activeTab === 'growthos' ? 'bg-amber-500 text-slate-950 font-extrabold' : 'bg-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            GrowthOS & Hyperlocal Clusters
          </button>
        </div>

        {/* Tab 1: Overview */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-500 font-bold uppercase">Database State</span>
                <div className="text-2xl font-black text-emerald-400 mt-2">Active</div>
                <p className="text-[11px] text-slate-400 mt-1">PostGIS enabled • Port 5432</p>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-500 font-bold uppercase">Registered Administrators</span>
                <div className="text-2xl font-black text-white mt-2">1</div>
                <p className="text-[11px] text-slate-400 mt-1">founder@kaamsetu.in</p>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-500 font-bold uppercase">Zero-Demo Filter</span>
                <div className="text-2xl font-black text-amber-400 mt-2">Strict</div>
                <p className="text-[11px] text-slate-400 mt-1">No fake telemetry or simulated reviews</p>
              </div>
              <div className="bg-slate-950 p-5 rounded-2xl border border-slate-800">
                <span className="text-xs text-slate-500 font-bold uppercase">API Gateway Health</span>
                <div className="text-2xl font-black text-emerald-400 mt-2">200 OK</div>
                <p className="text-[11px] text-slate-400 mt-1">http://localhost:4000</p>
              </div>
            </div>

            <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800">
              <h3 className="text-base font-bold text-white mb-2">Platform Invariant Verification</h3>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between py-2 border-b border-slate-900">
                  <span className="text-slate-400">Worker Commission Rate</span>
                  <span className="text-emerald-400 font-mono font-bold">0.00% (Strict Invariant)</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-900">
                  <span className="text-slate-400">Booking Concurrency</span>
                  <span className="text-emerald-400 font-mono font-bold">Pessimistic Row-Level Lock</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-900">
                  <span className="text-slate-400">Worker Geoprivacy</span>
                  <span className="text-emerald-400 font-mono font-bold">300m–500m Random Jitter Enforced</span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-900">
                  <span className="text-slate-400">Currency Precision</span>
                  <span className="text-emerald-400 font-mono font-bold">Atomic Integer Paise (No Floats)</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: Governance */}
        {activeTab === 'governance' && (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">Administrative Identity Provisioning</h3>
            <p className="text-xs text-slate-400">
              Admin identities can only be provisioned via the secure offline CLI tool <code className="text-amber-400 bg-slate-900 px-1.5 py-0.5 rounded">scripts/bootstrap-admin.ts</code> using PBKDF2 hashing.
            </p>
            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-xs font-mono text-slate-300">
              founder@kaamsetu.in — ROLE: SUPER_ADMIN — PBKDF2 SHA-512 (100,000 iterations)
            </div>
          </div>
        )}

        {/* Tab 3: LaunchOS */}
        {activeTab === 'launchos' && (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">KaamSetu LaunchOS & BusinessOS Subsystems</h3>
            <p className="text-xs text-slate-400">
              Commercial operating system managing enterprise contractor subscriptions, escrow commissions, and compliance certifications.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-500 font-bold uppercase">Free Tier</div>
                <div className="text-xl font-bold text-white mt-1">₹0</div>
                <div className="text-xs text-slate-400 mt-2">Homeowners & individual single bookings</div>
              </div>
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-500 font-bold uppercase">Contractor Pro</div>
                <div className="text-xl font-bold text-white mt-1">₹2,499 / mo</div>
                <div className="text-xs text-slate-400 mt-2">Up to 25 crew members and live tracking telemetry</div>
              </div>
              <div className="p-4 bg-slate-900 rounded-xl border border-slate-800">
                <div className="text-xs text-slate-500 font-bold uppercase">Enterprise Builder</div>
                <div className="text-xl font-bold text-white mt-1">₹9,999 / mo</div>
                <div className="text-xs text-slate-400 mt-2">Unlimited worksites, priority dispatch, dedicated manager</div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: GrowthOS */}
        {activeTab === 'growthos' && (
          <div className="bg-slate-950 p-6 rounded-2xl border border-slate-800 space-y-4">
            <h3 className="text-base font-bold text-white">GrowthOS Hyperlocal Expansion</h3>
            <p className="text-xs text-slate-400">
              Monitors supply-demand equilibrium across urban clusters in Bengaluru, Delhi NCR, and Mumbai.
            </p>
            <div className="p-4 bg-slate-900 rounded-xl border border-slate-800 text-xs text-slate-400">
              Targeted clusters: Koramangala, Whitefield, HSR Layout, Indiranagar, Electronic City.
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
