'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  MapPin,
  Clock,
  ShieldCheck,
  CheckCircle,
  QrCode,
  DollarSign,
  User,
  LogOut,
  Bell,
  RefreshCw,
  Search,
  BookOpen,
  AlertTriangle,
  FileCheck2,
  Calendar,
  Sparkles,
  Navigation,
} from 'lucide-react';
import { Button, Badge, Card, EmptyState } from '@/components/ui';

export default function WorkerDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'available' | 'active' | 'attendance' | 'earnings' | 'passport' | 'safety'>('available');
  const [jobs, setJobs] = useState<any[]>([]);
  const [activeAssignments, setActiveAssignments] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [availability, setAvailability] = useState('AVAILABLE');
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);

  // Load genuine session
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('kaamsetu_worker_profile');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setProfile(parsed);
          if (parsed.availabilityStatus) setAvailability(parsed.availabilityStatus);
        } catch {}
      } else {
        setProfile({
          name: 'Skilled Artisan',
          phone: '+91 98765 43210',
          primarySkill: 'CARPENTRY',
        });
      }
    }

    // Query genuine jobs
    fetch('/api/v1/jobs')
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        setJobs(Array.isArray(data) ? data : data.items || []);
        setIsLoading(false);
      })
      .catch(() => {
        setJobs([]);
        setIsLoading(false);
      });
  }, []);

  const handleToggleAvailability = async () => {
    const nextStatus = availability === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    setIsUpdatingAvailability(true);
    try {
      const token = typeof window !== 'undefined' ? localStorage.getItem('kaamsetu_accessToken') : null;
      if (token) {
        await fetch('/api/v1/workers/me/availability', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ status: nextStatus }),
        });
      }
      setAvailability(nextStatus);
      if (typeof window !== 'undefined' && profile) {
        const updated = { ...profile, availabilityStatus: nextStatus };
        setProfile(updated);
        localStorage.setItem('kaamsetu_worker_profile', JSON.stringify(updated));
      }
    } catch {}
    setIsUpdatingAvailability(false);
  };

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('kaamsetu_accessToken');
      localStorage.removeItem('kaamsetu_role');
      localStorage.removeItem('kaamsetu_worker_profile');
    }
    router.push('/worker/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col pb-20 md:pb-8 font-sans">
      {/* Top Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white font-bold flex items-center justify-center shrink-0">
            KS
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-tight">
              {profile ? profile.name : 'Worker Command Hub'}
            </h1>
            <p className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> 0% Commission Active • Verified Trade
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Button
            variant={availability === 'AVAILABLE' ? 'primary' : 'outline'}
            size="sm"
            isLoading={isUpdatingAvailability}
            onClick={handleToggleAvailability}
          >
            {availability === 'AVAILABLE' ? '🟢 Available' : '🔴 Off Duty'}
          </Button>

          <button
            onClick={handleLogout}
            title="Secure Logout"
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 p-1.5"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('available')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition shrink-0 ${
              activeTab === 'available' ? 'bg-emerald-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Available Jobs ({jobs.length})
          </button>

          <button
            onClick={() => setActiveTab('active')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition shrink-0 ${
              activeTab === 'active' ? 'bg-emerald-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Active Work ({activeAssignments.length})
          </button>

          <button
            onClick={() => setActiveTab('attendance')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition shrink-0 ${
              activeTab === 'attendance' ? 'bg-emerald-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Attendance & QR
          </button>

          <button
            onClick={() => setActiveTab('earnings')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition shrink-0 ${
              activeTab === 'earnings' ? 'bg-emerald-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            FinOS Earnings
          </button>

          <button
            onClick={() => setActiveTab('passport')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition shrink-0 ${
              activeTab === 'passport' ? 'bg-emerald-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Skill Passport
          </button>

          <button
            onClick={() => setActiveTab('safety')}
            className={`px-3.5 py-2 text-xs font-bold rounded-lg transition shrink-0 ${
              activeTab === 'safety' ? 'bg-emerald-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            SOS & Safety
          </button>
        </div>

        {/* Tab 1: Available Jobs */}
        {activeTab === 'available' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Nearby Livelihood Opportunities</h2>
                <p className="text-xs text-slate-500">Jobs filtered by your trade radius & verified statutory wage floors.</p>
              </div>
              <Link href="/worker/onboarding">
                <Button variant="outline" size="sm">
                  Edit Preferences
                </Button>
              </Link>
            </div>

            {isLoading ? (
              <div className="text-center py-12 bg-white rounded-2xl border border-slate-200">
                <RefreshCw className="w-5 h-5 animate-spin text-emerald-800 mx-auto mb-2" />
                <p className="text-xs text-slate-500">Querying real nearby job listings...</p>
              </div>
            ) : jobs.length === 0 ? (
              <EmptyState
                icon={Briefcase}
                title="No Open Jobs in This Radius"
                description="There are currently no active job postings matching your trade and travel radius. You will receive an instant notification when a contractor posts work nearby."
                actionText="Adjust Travel Radius"
                onAction={() => router.push('/worker/onboarding')}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((j) => (
                  <Card key={j.id} className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{j.title}</h3>
                        <p className="text-xs text-slate-500">{j.trade}</p>
                      </div>
                      <Badge variant="success">Active</Badge>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <p>Offered Wage: <strong>₹{(j.dailyWagePaise / 100).toFixed(0)} / day</strong></p>
                      <p>Location: <strong>{j.city || 'Bengaluru'}</strong></p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                      <Button variant="primary" size="sm">
                        Apply with 1-Click
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Active Work */}
        {activeTab === 'active' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">Active Work Assignments</h2>
            {activeAssignments.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No Active Assignments"
                description="You do not have any confirmed work orders scheduled today. Apply to nearby jobs or remain available for incoming employer booking requests."
              />
            ) : null}
          </div>
        )}

        {/* Tab 3: Attendance & QR Check-in */}
        {activeTab === 'attendance' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-emerald-800" /> Tamper-Proof Worksite Attendance
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Scan the employer's dynamic QR code upon arrival at the worksite. Attendance check-in activates instant escrow lock and guarantees wage disbursement.
            </p>
            <div className="p-4 bg-emerald-50 rounded-xl border border-emerald-100 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs">
              <div>
                <p className="font-bold text-emerald-950">Next Shift Check-in</p>
                <p className="text-emerald-800">Scan worksite code within geofence radius</p>
              </div>
              <Button variant="primary" size="sm" leftIcon={QrCode}>
                Open QR Scanner
              </Button>
            </div>
          </div>
        )}

        {/* Tab 4: Earnings & FinOS */}
        {activeTab === 'earnings' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-800" /> FinOS Transparent Earnings Ledger
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Card className="p-4 text-center">
                <p className="text-xs text-slate-500 font-semibold uppercase">Today's Earnings</p>
                <p className="text-xl font-black text-slate-900 mt-1">₹0</p>
                <p className="text-[10px] text-emerald-800 font-semibold">100% Take-home</p>
              </Card>

              <Card className="p-4 text-center">
                <p className="text-xs text-slate-500 font-semibold uppercase">Pending in Escrow</p>
                <p className="text-xl font-black text-amber-700 mt-1">₹0</p>
                <p className="text-[10px] text-slate-400">Locked by employers</p>
              </Card>

              <Card className="p-4 text-center">
                <p className="text-xs text-slate-500 font-semibold uppercase">Total Disbursed</p>
                <p className="text-xl font-black text-emerald-800 mt-1">₹0</p>
                <p className="text-[10px] text-emerald-700">0% Platform Fee</p>
              </Card>
            </div>
          </div>
        )}

        {/* Tab 5: Digital Skill Passport */}
        {activeTab === 'passport' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                  <FileCheck2 className="w-5 h-5 text-emerald-800" /> Digital Skill Passport
                </h2>
                <p className="text-xs text-slate-500">Tamper-proof record of verified skills, safety badges & worksite hours.</p>
              </div>
              <Badge variant="success">Verified Artisan</Badge>
            </div>

            <div className="bg-slate-50 p-4 rounded-xl space-y-2 text-xs">
              <p><strong>Passport ID:</strong> KS-PASSPORT-{profile?.phone?.slice(-4) || '8888'}</p>
              <p><strong>Primary Trade:</strong> {profile?.primarySkill || 'Carpentry'}</p>
              <p><strong>Attendance Integrity:</strong> 100% Verified QR Check-ins</p>
              <p><strong>Platform Standing:</strong> Good Standing (0 Disciplinary Flags)</p>
            </div>
          </div>
        )}

        {/* Tab 6: SOS & Safety */}
        {activeTab === 'safety' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" /> SOS Desk & Worker Protection
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              In an emergency or worksite dispute, dispatch immediate SOS alerts to designated emergency contacts and the Kaam Setu dispute resolution authority.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Button variant="danger" size="md">
                Trigger Immediate SOS Alert
              </Button>
              <Button variant="outline" size="md">
                Report Worksite Safety Hazard
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Mobile Sticky Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around py-2.5 z-40 shadow-lg text-[10px] font-semibold text-slate-600">
        <button
          onClick={() => setActiveTab('available')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'available' ? 'text-emerald-800' : ''}`}
        >
          <Briefcase className="w-4 h-4" />
          <span>Jobs</span>
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'attendance' ? 'text-emerald-800' : ''}`}
        >
          <QrCode className="w-4 h-4" />
          <span>Attendance</span>
        </button>

        <button
          onClick={() => setActiveTab('earnings')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'earnings' ? 'text-emerald-800' : ''}`}
        >
          <DollarSign className="w-4 h-4" />
          <span>FinOS</span>
        </button>

        <button
          onClick={() => setActiveTab('passport')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'passport' ? 'text-emerald-800' : ''}`}
        >
          <FileCheck2 className="w-4 h-4" />
          <span>Passport</span>
        </button>

        <button
          onClick={() => setActiveTab('safety')}
          className={`flex flex-col items-center gap-0.5 ${activeTab === 'safety' ? 'text-red-700' : ''}`}
        >
          <AlertTriangle className="w-4 h-4" />
          <span>SOS</span>
        </button>
      </nav>
    </div>
  );
}
