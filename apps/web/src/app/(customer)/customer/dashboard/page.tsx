'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building, Plus, MapPin, Users, Navigation, CheckCircle2, Clock, ShieldCheck, LogOut, CreditCard, Briefcase, Search, Calendar, AlertCircle, ExternalLink, ChevronRight } from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';
import { apiFetch, extractApiErrorMessage, getActiveAccountKey, getStoredAccessToken } from '@/lib/api-client';
import { clearAccountOfflineData, loadOfflineDraft, saveOfflineDraft } from '@/lib/offline-db';
import { enqueueSyncOperation } from '@/lib/sync-engine';
import { usePwa } from '@/components/pwa/PwaProvider';
import { CustomerMobileBottomNav } from '@/components/navigation/MobilePortalNav';
import { LiveOsmMap } from '@/components/maps/LiveOsmMap';

export default function CustomerDashboardPage() {
  const router = useRouter();
  const [profile, setProfile] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'worksites' | 'post' | 'applicants' | 'escrow'>('worksites');
  const [bookingsCount, setBookingsCount] = useState<number>(0);
  const [activeBookings, setActiveBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [isPosting, setIsPosting] = useState(false);
  const [jobTitle, setJobTitle] = useState('');
  const [trade, setTrade] = useState('CARPENTER');
  const [rate, setRate] = useState('850');
  const [worksiteCoords, setWorksiteCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [postMessage, setPostMessage] = useState('');
  const [escrowNotice, setEscrowNotice] = useState('');
  const { isOnline, isBackendReachable } = usePwa();

  useEffect(() => {
    const accountKey = getActiveAccountKey();
    if (typeof window !== 'undefined') {
      const stored = localStorage.getItem('kaamsetu_customer_profile');
      if (stored) {
        try {
          setProfile(JSON.parse(stored));
        } catch {}
      }
    }

    loadOfflineDraft<any>(accountKey, 'job_draft').then((draft) => {
      if (draft) {
        if (draft.jobTitle) setJobTitle(draft.jobTitle);
        if (draft.trade) setTrade(draft.trade);
        if (draft.rate) setRate(draft.rate);
      }
    });

    async function loadCustomerData() {
      const token = getStoredAccessToken();
      if (!token) {
        setLoading(false);
        return;
      }
      try {
        const [meData, data] = await Promise.all([
          apiFetch<any>('/api/v1/auth/me').catch(() => null),
          apiFetch<any>('/api/v1/bookings/me').catch(() => []),
        ]);
        if (meData?.user) {
          const syncedProfile = {
            id: meData.user.id,
            name: meData.employerProfile?.fullName || meData.user.fullName,
            company:
              meData.employerProfile?.organizationName ||
              meData.employerProfile?.businessName ||
              (meData.user.primaryRole === 'CONTRACTOR' ? 'Independent Contractor' : 'Individual Client'),
            phone: meData.user.phoneNumber,
            accountType: meData.employerProfile?.employerType || 'INDIVIDUAL',
            city: meData.employerProfile?.city || 'Bengaluru',
            role: meData.user.primaryRole,
          };
          setProfile(syncedProfile);
          if (typeof window !== 'undefined') {
            localStorage.setItem('kaamsetu_user', JSON.stringify(meData.user));
            localStorage.setItem('kaamsetu_customer_profile', JSON.stringify(syncedProfile));
          }
        }
        const list = Array.isArray(data) ? data : Array.isArray(data?.bookings) ? data.bookings : [];
        setActiveBookings(list);
        setBookingsCount(list.length);
      } catch {
        // Zero demo data retained
      } finally {
        setLoading(false);
      }
    }

    loadCustomerData();
  }, []);

  const handleSaveDraft = async () => {
    await saveOfflineDraft(getActiveAccountKey(), 'job_draft', { jobTitle, trade, rate });
    setPostMessage('Work order draft saved locally to IndexedDB.');
  };

  const handleCaptureWorksiteGps = () => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) return;
    navigator.geolocation.getCurrentPosition(
      (pos) => setWorksiteCoords({ latitude: Number(pos.coords.latitude.toFixed(6)), longitude: Number(pos.coords.longitude.toFixed(6)) }),
      () => {}
    );
  };

  const handleCreateJob = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!worksiteCoords) {
      setPostMessage('Please select your worksite location on the OpenStreetMap map or click Use GPS before dispatching.');
      return;
    }
    setIsPosting(true);
    setPostMessage('');
    const wagePaise = Math.max(40000, Math.round((Number(rate) || 850) * 100));

    const jobPayload = {
      title: jobTitle,
      description: `${jobTitle} (${trade}) — Daily Wage Work Order`,
      trade,
      wageOfferedPaise: wagePaise,
      worksiteAddress: profile?.worksiteAddress || `${profile?.city || 'Bengaluru'} Worksite`,
      worksiteLocation: worksiteCoords,
      startDate: new Date().toISOString().slice(0, 10),
      startTime: '08:30',
    };

    if (!isOnline || !isBackendReachable) {
      await enqueueSyncOperation({
        type: 'JOB_DRAFT',
        label: `Work Order Draft: ${jobTitle}`,
        endpoint: '/api/v1/jobs',
        method: 'POST',
        payload: jobPayload,
      });
      setPostMessage('Offline Mode: Work order queued for server submission once online.');
      setIsPosting(false);
      return;
    }

    try {
      await apiFetch('/api/v1/jobs', {
        method: 'POST',
        body: jobPayload,
      });
      setPostMessage('Work order dispatched to marketplace.');
      setJobTitle('');
    } catch (err: any) {
      setPostMessage(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
      await saveOfflineDraft(getActiveAccountKey(), 'job_draft', { jobTitle, trade, rate });
    } finally {
      setIsPosting(false);
    }
  };

  const handleLogout = async () => {
    await clearAccountOfflineData(getActiveAccountKey());
    if (typeof window !== 'undefined') {
      localStorage.removeItem('kaamsetu_accessToken');
      localStorage.removeItem('kaamsetu_customer_token');
      localStorage.removeItem('kaamsetu_role');
      localStorage.removeItem('kaamsetu_user');
      localStorage.removeItem('kaamsetu_customer_profile');
    }
    router.push('/customer/login');
  };

  const handleCreateSandboxEscrowOrder = async () => {
    setEscrowNotice('');
    try {
      const targetBooking = activeBookings.find((b) => b.status === 'CONFIRMED') || activeBookings[0];
      const order = await apiFetch<any>('/api/v1/payments/orders', {
        method: 'POST',
        body: {
          bookingId: targetBooking?.id || undefined,
          amountPaise: targetBooking?.agreedWagePaise || 85000,
          idempotencyKey: `escrow_${Date.now()}`,
        },
      });
      setEscrowNotice(`Sandbox Payment Order created (${order.id || 'ORDER_CREATED'} • Mode: SANDBOX). Real UPI/Razorpay settlement requires live gateway keys.`);
    } catch (err: any) {
      setEscrowNotice(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans pb-24 md:pb-8 overflow-x-hidden">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-blue-800 text-white font-bold flex items-center justify-center shadow-sm shrink-0">
            KS
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-1.5">
              <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight truncate">
                {profile?.company || profile?.fullName || 'Employer Command Center'}
              </h1>
              <Badge variant="info" size="sm">
                {profile?.accountType === 'ENTERPRISE' ? 'Enterprise' : 'Employer'}
              </Badge>
            </div>
            <p className="text-[11px] text-slate-500 truncate">
              {profile?.city || 'Select City'} • {profile?.id ? `Client #${profile.id.slice(0, 8)}` : 'Onboarding Pending'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/customer/bookings/new"
            className="inline-flex items-center gap-1 px-3 py-2 bg-blue-800 text-white text-xs font-bold rounded-lg hover:bg-blue-900 transition-colors shadow-xs"
          >
            <Plus className="w-3.5 h-3.5" /> <span className="hidden sm:inline">Book Verified</span> Worker
          </Link>
          <Link
            href="/find-workers"
            className="hidden md:inline-flex items-center gap-1.5 px-3 py-2 bg-white border border-slate-300 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-50 transition-colors"
          >
            <Search className="w-4 h-4 text-slate-400" /> Discover Directory
          </Link>
          <Link
            href="/customer/bookings"
            className="hidden sm:inline-flex items-center gap-1.5 px-3 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg hover:bg-slate-200 transition-colors"
          >
            <Briefcase className="w-4 h-4 text-slate-500" /> Orders ({bookingsCount})
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 p-1.5"
          >
            <LogOut className="w-4 h-4" /> <span className="hidden sm:inline">Sign Out</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Onboarding Banner if Profile Not Completed */}
        {!profile && (
          <div className="bg-gradient-to-r from-blue-900 to-indigo-900 text-white p-5 rounded-2xl shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="space-y-1">
              <span className="text-xs uppercase tracking-wider text-blue-200 font-bold">Action Recommended</span>
              <h2 className="text-lg font-bold">Complete Your Employer Organization Profile</h2>
              <p className="text-xs text-blue-100 max-w-2xl">
                Configure your enterprise GSTIN, primary billing worksite coordinates, and emergency site managers for automated worker matching.
              </p>
            </div>
            <Link
              href="/customer/onboarding"
              className="px-4 py-2.5 bg-amber-400 text-blue-950 font-bold text-xs rounded-xl hover:bg-amber-300 transition-colors shrink-0 shadow-sm"
            >
              Start Onboarding Wizard &rarr;
            </Link>
          </div>
        )}

        {/* Quick KPI Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="p-4 bg-white border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 font-medium">Active Bookings</span>
              <Clock className="w-4 h-4 text-blue-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{bookingsCount}</div>
            <p className="text-xs text-slate-400 mt-1">Pending & accepted shifts</p>
          </Card>
          <Card className="p-4 bg-white border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 font-medium">Confirmed Wage Obligations</span>
              <CreditCard className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">
              ₹{(activeBookings.filter((b) => b.status === 'CONFIRMED').reduce((sum, b) => sum + Number(b.agreedWagePaise || 0), 0) / 100).toFixed(2)}
            </div>
            <p className="text-xs text-slate-400 mt-1">Secured in integer paise</p>
          </Card>
          <Card className="p-4 bg-white border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 font-medium">Pessimistic Locks</span>
              <ShieldCheck className="w-4 h-4 text-purple-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{bookingsCount > 0 ? bookingsCount : '0'}</div>
            <p className="text-xs text-slate-400 mt-1">Zero double-booking lock</p>
          </Card>
          <Card className="p-4 bg-white border-slate-200">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs text-slate-500 font-medium">Assigned Crew</span>
              <Users className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-2xl font-black text-slate-900">{activeBookings.filter((b) => b.status === 'CONFIRMED').length}</div>
            <p className="text-xs text-slate-400 mt-1">Zero demo worker records</p>
          </Card>
        </div>

        {/* Navigation Tabs */}
        <div className="flex gap-2 border-b border-slate-200 pb-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('worksites')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors shrink-0 ${
              activeTab === 'worksites' ? 'bg-blue-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Active Worksites & Demands
          </button>
          <button
            onClick={() => setActiveTab('post')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors shrink-0 ${
              activeTab === 'post' ? 'bg-blue-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Create Work Order
          </button>
          <button
            onClick={() => setActiveTab('applicants')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors shrink-0 ${
              activeTab === 'applicants' ? 'bg-blue-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            Matched Trade Workers (0)
          </button>
          <button
            onClick={() => setActiveTab('escrow')}
            className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors shrink-0 ${
              activeTab === 'escrow' ? 'bg-blue-800 text-white' : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
            }`}
          >
            FinOS Escrow Ledger
          </button>
        </div>

        {/* Tab 1: Worksites & Demands */}
        {activeTab === 'worksites' && (
          <div className="space-y-4">
            {bookingsCount > 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <h3 className="text-base font-bold text-slate-900">Current Work Orders & Dispatches</h3>
                    <p className="text-xs text-slate-500">Live PostgreSQL bookings linked to your authenticated account</p>
                  </div>
                  <Link
                    href="/customer/bookings"
                    className="text-xs text-blue-700 font-bold hover:text-blue-900 flex items-center gap-1"
                  >
                    View All Orders &rarr;
                  </Link>
                </div>
                <div className="divide-y divide-slate-100">
                  {activeBookings.map((b) => (
                    <div key={b.id} className="py-3 flex items-center justify-between">
                      <div>
                        <span className="text-xs font-bold text-slate-900">Booking #{b.id.slice(0, 8)}</span>
                        <p className="text-xs text-slate-500">Wage: ₹{((b.agreedWagePaise || 0) / 100).toFixed(2)}</p>
                      </div>
                      <Badge variant="info" size="sm">{b.status}</Badge>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="bg-white p-8 rounded-2xl border border-dashed border-slate-300 text-center py-12">
                <Building className="w-12 h-12 text-slate-400 mx-auto mb-3" />
                <h3 className="text-base font-bold text-slate-800">No Active Worksites Registered</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
                  You have not dispatched any work orders yet. Create your first worksite requirement or book a verified professional through our intelligent matching wizard.
                </p>
                <div className="mt-5 flex items-center justify-center gap-3">
                  <Link
                    href="/customer/bookings/new"
                    className="px-4 py-2 bg-blue-800 text-white text-xs font-semibold rounded-lg hover:bg-blue-900 transition-colors shadow-xs"
                  >
                    Book Worker Wizard
                  </Link>
                  <button
                    onClick={() => setActiveTab('post')}
                    className="px-4 py-2 bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg hover:bg-slate-200 transition-colors"
                  >
                    Post Site Demand
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 2: Post Job */}
        {activeTab === 'post' && (
          <div className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs max-w-xl mx-auto">
            <h2 className="text-lg font-bold text-slate-900 mb-1">Post Work Requirement</h2>
            <p className="text-xs text-slate-500 mb-6">
              Specify trade and daily rate. Dispatches online or queues safely as an offline draft.
            </p>

            {postMessage && (
              <div className="mb-4 p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                {postMessage}
              </div>
            )}

            <form onSubmit={handleCreateJob} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-700">Project / Site Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Door & Window Carpentry"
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
                    <option value="CARPENTER">Carpenter</option>
                    <option value="ELECTRICIAN">Electrician</option>
                    <option value="PLUMBER">Plumber</option>
                    <option value="MASON">Mason</option>
                    <option value="PAINTER">Painter</option>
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

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-bold text-slate-700">Worksite Pin (OpenStreetMap)</label>
                  <button
                    type="button"
                    onClick={handleCaptureWorksiteGps}
                    className="text-xs font-bold text-blue-700 hover:underline"
                  >
                    Use Current GPS
                  </button>
                </div>
                <LiveOsmMap
                  center={worksiteCoords || { latitude: 12.9716, longitude: 77.5946 }}
                  zoom={12}
                  heightClass="h-44"
                  selectedLocation={worksiteCoords ? { ...worksiteCoords, label: 'Worksite Pin' } : null}
                  onLocationSelect={(lat, lon) => setWorksiteCoords({ latitude: lat, longitude: lon })}
                />
              </div>

              <div className="p-3 bg-blue-50 rounded-lg border border-blue-100 text-xs text-blue-900">
                <strong>Zero-Commission Wage Guarantee:</strong> Wages are calculated in integer Indian paise with zero worker commission deduction.
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={isPosting}
                  className="flex-1 py-2.5 bg-blue-800 text-white font-bold text-sm rounded-lg hover:bg-blue-900 transition-colors shadow-xs disabled:opacity-50"
                >
                  {isPosting ? 'Dispatching...' : 'Dispatch Work Order'}
                </button>
                <button
                  type="button"
                  onClick={handleSaveDraft}
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-200 transition-colors"
                >
                  Save Draft
                </button>
                <Link
                  href="/customer/bookings/new"
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 font-bold text-sm rounded-lg hover:bg-slate-200 transition-colors text-center"
                >
                  Wizard
                </Link>
              </div>
            </form>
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
            <div className="mt-4">
              <Link
                href="/find-workers"
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-800 text-white text-xs font-bold rounded-lg hover:bg-blue-900 transition-colors"
              >
                <Search className="w-4 h-4" /> Browse Verified Directory
              </Link>
            </div>
          </div>
        )}

        {/* Tab 4: Escrow */}
        {activeTab === 'escrow' && (
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs space-y-4">
            <h3 className="text-base font-bold text-slate-900">Integer-Paise FinOS Balance</h3>
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center">
              <div>
                <span className="text-xs text-slate-500">Secured Escrow Balance</span>
                <div className="text-2xl font-black text-slate-900">₹0.00</div>
              </div>
              <button
                type="button"
                onClick={handleCreateSandboxEscrowOrder}
                className="px-4 py-2 bg-emerald-800 text-white text-xs font-bold rounded-lg hover:bg-emerald-900 transition-colors"
              >
                + Create Sandbox Escrow Order
              </button>
            </div>
            {escrowNotice && (
              <div className="p-3 bg-blue-50 border border-blue-200 rounded-xl text-xs text-blue-900">
                {escrowNotice}
              </div>
            )}
            <p className="text-xs text-slate-500">
              All transactions are recorded in atomic integer paise (₹1 = 100 paise) preventing floating point drift.
            </p>
          </div>
        )}
      </main>
      <CustomerMobileBottomNav />
    </div>
  );
}
