'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Briefcase,
  ShieldCheck,
  QrCode,
  DollarSign,
  LogOut,
  Bell,
  RefreshCw,
  AlertTriangle,
  FileCheck2,
  Calendar,
  Sparkles,
  MessageSquare,
  GraduationCap,
  HeartHandshake,
  Download,
} from 'lucide-react';
import { Button, Badge, Card, EmptyState } from '@/components/ui';
import { apiFetch, getActiveAccountKey, getStoredAccessToken } from '@/lib/api-client';
import { clearAccountOfflineData, loadCachedReference, saveCachedReference } from '@/lib/offline-db';
import { WorkerMobileBottomNav } from '@/components/navigation/MobilePortalNav';
import { usePwa } from '@/components/pwa/PwaProvider';

export default function WorkerDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'available' | 'active' | 'attendance' | 'earnings' | 'passport' | 'safety'>('available');
  const [jobs, setJobs] = useState<any[]>([]);
  const [activeAssignments, setActiveAssignments] = useState<any[]>([]);
  const [actionNotice, setActionNotice] = useState('');
  const [appliedJobIds, setAppliedJobIds] = useState<string[]>([]);
  const [cachedAt, setCachedAt] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [availability, setAvailability] = useState('AVAILABLE');
  const [isUpdatingAvailability, setIsUpdatingAvailability] = useState(false);
  const { pendingSyncCount, canInstall } = usePwa();

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('kaamsetu_worker_profile');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          setProfile(parsed);
          if (parsed.availabilityStatus) setAvailability(parsed.availabilityStatus);
        } catch {}
      }
    }

    const token = getStoredAccessToken();
    if (token) {
      apiFetch<any>('/api/v1/auth/me')
        .then((meData) => {
          if (meData?.user) {
            const synced = {
              id: meData.user.id,
              phone: meData.user.phoneNumber,
              name: meData.user.fullName,
              primarySkill: meData.workerProfile?.primaryOccupation || 'CARPENTER',
              availabilityStatus: meData.workerProfile?.availabilityStatus || 'AVAILABLE',
              role: 'WORKER',
            };
            setProfile(synced);
            if (synced.availabilityStatus) setAvailability(synced.availabilityStatus);
            if (typeof window !== 'undefined') {
              localStorage.setItem('kaamsetu_user', JSON.stringify(meData.user));
              localStorage.setItem('kaamsetu_worker_profile', JSON.stringify(synced));
            }
          }
        })
        .catch(() => {});
      apiFetch<any[]>('/api/v1/bookings/me')
        .then((list) => {
          if (Array.isArray(list)) setActiveAssignments(list);
        })
        .catch(() => {});
    }

    const accountKey = getActiveAccountKey();
    apiFetch<any>('/api/v1/jobs')
      .then(async (data) => {
        const list = Array.isArray(data) ? data : data?.jobs || data?.items || [];
        setJobs(list);
        setCachedAt(null);
        await saveCachedReference(accountKey, 'public_jobs', list);
      })
      .catch(async () => {
        const cached = await loadCachedReference<any[]>(accountKey, 'public_jobs');
        if (cached) {
          setJobs(cached.data);
          setCachedAt(cached.cachedAt);
        } else {
          setJobs([]);
        }
      })
      .finally(() => setIsLoading(false));
  }, []);

  const handleToggleAvailability = async () => {
    const nextStatus = availability === 'AVAILABLE' ? 'UNAVAILABLE' : 'AVAILABLE';
    setIsUpdatingAvailability(true);
    try {
      const token = getStoredAccessToken();
      if (token) {
        await apiFetch('/api/v1/workers/me/availability', {
          method: 'POST',
          body: { status: nextStatus },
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

  const handleBookingDecision = async (bookingId: string, action: 'accept' | 'decline') => {
    setActionNotice('');
    try {
      await apiFetch(`/api/v1/bookings/${bookingId}/${action}`, { method: 'POST', body: {} });
      const refreshed = await apiFetch<any[]>('/api/v1/bookings/me');
      if (Array.isArray(refreshed)) setActiveAssignments(refreshed);
      setActionNotice(action === 'accept' ? 'Booking confirmed! Work agreement generated and live GPS check-in unlocked.' : 'Booking declined.');
    } catch (err: any) {
      setActionNotice(err?.message || 'Unable to update booking status.');
    }
  };

  const handleApplyJob = async (jobId: string) => {
    setActionNotice('');
    try {
      await apiFetch(`/api/v1/jobs/${jobId}/applications`, { method: 'POST', body: {} });
      setAppliedJobIds((prev) => [...prev, jobId]);
      setActionNotice('Job application submitted to employer.');
    } catch (err: any) {
      setActionNotice(err?.message || 'Unable to apply for job.');
    }
  };

  const handleLogout = async () => {
    await clearAccountOfflineData(getActiveAccountKey());
    if (typeof window !== 'undefined') {
      localStorage.removeItem('kaamsetu_accessToken');
      localStorage.removeItem('kaamsetu_role');
      localStorage.removeItem('kaamsetu_user');
      localStorage.removeItem('kaamsetu_worker_profile');
    }
    router.push('/worker/login');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col pb-24 md:pb-8 font-sans">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-800 text-white font-bold flex items-center justify-center shrink-0">
            KS
          </div>
          <div>
            <h1 className="text-sm font-bold text-slate-900 leading-tight">
              {profile?.name || 'Worker Command Hub'}
            </h1>
            <p className="text-[11px] text-emerald-800 font-semibold flex items-center gap-1">
              <ShieldCheck className="w-3 h-3" /> 0% Commission • {profile?.primarySkill || 'Trade Profile'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/worker/notifications"
            className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 relative"
            aria-label="Notifications and Offline Sync"
          >
            <Bell className="w-4 h-4" />
            {pendingSyncCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-amber-500 text-white text-[9px] font-bold flex items-center justify-center">
                {pendingSyncCount}
              </span>
            )}
          </Link>

          <Button
            variant={availability === 'AVAILABLE' ? 'primary' : 'outline'}
            size="sm"
            isLoading={isUpdatingAvailability}
            onClick={handleToggleAvailability}
          >
            {availability === 'AVAILABLE' ? 'Available' : 'Off Duty'}
          </Button>

          <button
            onClick={handleLogout}
            title="Secure Logout"
            className="hidden sm:flex text-xs text-slate-500 hover:text-slate-800 items-center gap-1 p-1.5"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {!profile && (
          <div className="bg-emerald-900 text-white p-4 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-xs">
            <div className="text-xs">
              <p className="font-bold text-sm">Complete Your Worker Profile & Skill Passport</p>
              <p className="text-emerald-100 mt-0.5">
                Sign in with OTP or complete onboarding to receive real hyperlocal job offers.
              </p>
            </div>
            <Link
              href="/worker/onboarding"
              className="px-4 py-2 bg-amber-400 text-emerald-950 font-bold text-xs rounded-xl shrink-0 hover:bg-amber-300"
            >
              Complete Onboarding &rarr;
            </Link>
          </div>
        )}

        {/* Quick Worker Ecosystem Shortcuts */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2.5 text-xs">
          <Link href="/worker/copilot" className="p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center gap-2 font-bold text-slate-800 shadow-2xs">
            <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" /> AI Copilot
          </Link>
          <Link href="/worker/messages" className="p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center gap-2 font-bold text-slate-800 shadow-2xs">
            <MessageSquare className="w-4 h-4 text-emerald-700 shrink-0" /> Messages
          </Link>
          <Link href="/worker/attendance" className="p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center gap-2 font-bold text-slate-800 shadow-2xs">
            <QrCode className="w-4 h-4 text-emerald-700 shrink-0" /> Attendance
          </Link>
          <Link href="/worker/agreements" className="p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center gap-2 font-bold text-slate-800 shadow-2xs">
            <FileCheck2 className="w-4 h-4 text-emerald-700 shrink-0" /> Agreements
          </Link>
          <Link href="/worker/learn" className="p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center gap-2 font-bold text-slate-800 shadow-2xs">
            <GraduationCap className="w-4 h-4 text-emerald-700 shrink-0" /> SkillOS
          </Link>
          <Link href="/worker/welfare" className="p-3 bg-white rounded-xl border border-slate-200 hover:border-emerald-400 flex items-center gap-2 font-bold text-slate-800 shadow-2xs">
            <HeartHandshake className="w-4 h-4 text-emerald-700 shrink-0" /> Welfare
          </Link>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          {(['available', 'active', 'attendance', 'earnings', 'passport', 'safety'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition shrink-0 ${
                activeTab === tab
                  ? 'bg-emerald-800 text-white'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab === 'available'
                ? `Available Jobs (${jobs.length})`
                : tab === 'active'
                  ? `Active Work (${activeAssignments.length})`
                  : tab === 'attendance'
                    ? 'Attendance & GPS'
                    : tab === 'earnings'
                      ? 'FinOS Earnings'
                      : tab === 'passport'
                        ? 'Skill Passport'
                        : 'SOS & Safety'}
            </button>
          ))}
        </div>

        {actionNotice && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-semibold text-emerald-900">
            {actionNotice}
          </div>
        )}

        {cachedAt && (
          <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-xl text-[11px] text-amber-900">
            Showing cached job listings from {new Date(cachedAt).toLocaleString()}. Connect to internet to verify live availability.
          </div>
        )}

        {activeTab === 'available' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Nearby Livelihood Opportunities</h2>
                <p className="text-xs text-slate-500">Live jobs matching your trade radius & statutory wage floors.</p>
              </div>
              <Link href="/worker/onboarding">
                <Button variant="outline" size="sm">Edit Preferences</Button>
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
                description="There are currently no active job postings matching your trade and travel radius."
                actionText="Ask AI Rozgar Copilot"
                onAction={() => router.push('/worker/copilot')}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {jobs.map((j) => (
                  <Card key={j.id} className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{j.title}</h3>
                        <p className="text-xs text-slate-500">{j.trade || j.category}</p>
                      </div>
                      <Badge variant="success">{j.status || 'Active'}</Badge>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <p>Offered Wage: <strong>₹{((j.dailyWagePaise || j.wageOfferedPaise || 0) / 100).toFixed(0)} / day</strong></p>
                      <p>Location: <strong>{j.city || 'Bengaluru'}</strong></p>
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-2">
                      <Link href={`/worker/copilot`} className="text-xs font-bold text-emerald-800 hover:underline">
                        Ask Copilot &rarr;
                      </Link>
                      <Button
                        size="sm"
                        variant={appliedJobIds.includes(j.id) ? 'outline' : 'primary'}
                        disabled={appliedJobIds.includes(j.id)}
                        onClick={() => handleApplyJob(j.id)}
                      >
                        {appliedJobIds.includes(j.id) ? 'Applied' : 'Apply Now'}
                      </Button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'active' && (
          <div className="space-y-4">
            <h2 className="text-base font-bold text-slate-900">Incoming Booking Requests &amp; Active Work</h2>
            {activeAssignments.length === 0 ? (
              <EmptyState
                icon={Calendar}
                title="No Active Assignments"
                description="Incoming booking offers and confirmed work orders scheduled for you will appear here."
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {activeAssignments.map((b) => (
                  <Card key={b.id} className="space-y-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">{b.job?.title || `Work Order ${b.jobId}`}</h3>
                        <p className="text-xs text-slate-500">Booking #{b.id} • {b.job?.city || 'Local Worksite'}</p>
                      </div>
                      <Badge variant={b.status === 'CONFIRMED' ? 'success' : b.status === 'CANCELLED' || b.status === 'REJECTED' ? 'neutral' : 'warning'}>
                        {b.status}
                      </Badge>
                    </div>
                    <div className="text-xs text-slate-600 space-y-1">
                      <p>Agreed Wage: <strong>₹{((b.agreedWagePaise || 0) / 100).toFixed(0)}</strong> (0% deduction)</p>
                      {b.slotStartTime && <p>Shift Start: <strong>{new Date(b.slotStartTime).toLocaleString()}</strong></p>}
                    </div>
                    <div className="pt-2 border-t border-slate-100 flex flex-wrap gap-2">
                      {b.status === 'PENDING_WORKER_ACCEPTANCE' && (
                        <>
                          <Button size="sm" variant="primary" onClick={() => handleBookingDecision(b.id, 'accept')}>
                            Accept Booking
                          </Button>
                          <Button size="sm" variant="outline" onClick={() => handleBookingDecision(b.id, 'decline')}>
                            Decline
                          </Button>
                        </>
                      )}
                      {b.status === 'CONFIRMED' && (
                        <Link href="/worker/attendance">
                          <Button size="sm" variant="primary">Open GPS Attendance &amp; Live Tracking</Button>
                        </Link>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'attendance' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <QrCode className="w-5 h-5 text-emerald-800" /> Worksite Digital Attendance
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Use consented GPS check-in and worksite QR verification to record shifts accurately.
            </p>
            <Link href="/worker/attendance" className="inline-block">
              <Button variant="primary" size="sm" leftIcon={QrCode}>Open GPS Attendance Screen</Button>
            </Link>
          </div>
        )}

        {activeTab === 'earnings' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-emerald-800" /> FinOS Transparent Earnings
            </h2>
            <p className="text-xs text-slate-600">
              All earnings are tracked in atomic Indian paise with 0.00% worker commission.
            </p>
            <Link href="/worker/earnings" className="inline-block">
              <Button variant="primary" size="sm">Open Earnings Ledger</Button>
            </Link>
          </div>
        )}

        {activeTab === 'passport' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
                <FileCheck2 className="w-5 h-5 text-emerald-800" /> Digital Skill Passport
              </h2>
              <Badge variant={profile ? 'success' : 'neutral'}>
                {profile ? 'Profile Saved' : 'Incomplete'}
              </Badge>
            </div>
            <div className="bg-slate-50 p-4 rounded-xl space-y-1.5 text-xs">
              <p><strong>Primary Trade:</strong> {profile?.primarySkill || 'Not Selected Yet'}</p>
              <p><strong>Phone Verification:</strong> {profile?.phone ? 'Verified' : 'Sign in required'}</p>
            </div>
            <Link href="/worker/onboarding" className="inline-block">
              <Button variant="outline" size="sm">Update Skill Passport</Button>
            </Link>
          </div>
        )}

        {activeTab === 'safety' && (
          <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
            <h2 className="text-base font-bold text-red-700 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-red-600" /> KaamSetu Shield & SOS
            </h2>
            <p className="text-xs text-slate-600">
              Manage emergency contacts, call national helpline 112, or report unsafe worksite conditions.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/worker/safety">
                <Button variant="danger" size="sm">Open SOS & Safety Desk</Button>
              </Link>
              <Link href="/install">
                <Button variant="outline" size="sm" leftIcon={Download}>Install PWA App</Button>
              </Link>
            </div>
          </div>
        )}
      </main>

      <WorkerMobileBottomNav />
    </div>
  );
}
