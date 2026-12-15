'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Search,
  MapPin,
  Calendar,
  Clock,
  DollarSign,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  AlertCircle,
  Briefcase,
} from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { apiFetch, extractApiErrorMessage } from '@/lib/api-client';

export default function NewBookingWizardPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Booking fields
  const [serviceTrade, setServiceTrade] = useState('CARPENTER');
  const [workTitle, setWorkTitle] = useState('Cabinet & Door Repair Work');
  const [workDescription, setWorkDescription] = useState('Full day wooden door alignment and hinge installations.');
  const [workersCount, setWorkersCount] = useState('1');
  const [workDate, setWorkDate] = useState(new Date().toISOString().split('T')[0]);
  const [shiftHours, setShiftHours] = useState('8');
  const [proposedDailyWage, setProposedDailyWage] = useState('950');
  const [locationCity, setLocationCity] = useState('Bengaluru');
  const [locality, setLocality] = useState('Indiranagar');
  const [availableWorkers, setAvailableWorkers] = useState<any[]>([]);
  const [selectedWorkerId, setSelectedWorkerId] = useState<string>('');
  const [loadingWorkers, setLoadingWorkers] = useState(true);

  const trades = [
    { code: 'CARPENTER', label: 'Carpentry (बढ़ई)' },
    { code: 'ELECTRICIAN', label: 'Electrical (इलेक्ट्रिशियन)' },
    { code: 'PLUMBER', label: 'Plumbing (नलसाज)' },
    { code: 'MASON', label: 'Masonry / Civil (राजमिस्त्री)' },
    { code: 'PAINTER', label: 'Painting (पेंटिंग)' },
    { code: 'HOUSEKEEPING', label: 'Cleaning (सफाई कर्मी)' },
    { code: 'WELDER', label: 'Welding (वेल्डिंग)' },
  ];

  useEffect(() => {
    let active = true;
    const loadEligibleWorkers = async () => {
      setLoadingWorkers(true);
      try {
        const res = await apiFetch<any>('/api/v1/workers/discover?availabilityOnly=true&limit=20');
        const list = Array.isArray(res?.workers) ? res.workers : [];
        if (!active) return;
        setAvailableWorkers(list);
        if (list.length > 0) {
          setSelectedWorkerId(list[0].userId || list[0].id);
        }
      } catch {
        if (active) setAvailableWorkers([]);
      } finally {
        if (active) setLoadingWorkers(false);
      }
    };
    loadEligibleWorkers();
    return () => {
      active = false;
    };
  }, []);

  const handleCreateBooking = async () => {
    if (!selectedWorkerId) {
      setError('No available registered worker selected. Please post an open job so nearby workers can apply.');
      return;
    }
    setIsLoading(true);
    setError('');

    try {
      const startTime = `${workDate}T09:00:00.000Z`;
      const endTime = `${workDate}T17:00:00.000Z`;
      const agreedWagePaise = Number(proposedDailyWage) * 100;
      const idempotencyKey = `idemp_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;

      const createdJob = await apiFetch<any>('/api/v1/jobs', {
        method: 'POST',
        body: {
          title: workTitle,
          description: workDescription,
          trade: serviceTrade,
          requiredSkills: [serviceTrade],
          employmentType: 'DAILY_WAGE',
          urgency: 'NORMAL',
          wageType: 'DAILY',
          wageOfferedPaise: agreedWagePaise,
          headcountRequired: Number(workersCount) || 1,
          startDate: workDate,
          startTime: '09:00',
          estimatedDurationHours: Number(shiftHours) || 8,
          worksiteAddress: `${locality}, ${locationCity}`,
          worksiteLocation: { latitude: 12.9716, longitude: 77.5946 },
          status: 'PUBLISHED',
        },
      });

      const payload = {
        jobId: createdJob.id,
        workerId: selectedWorkerId,
        agreedWagePaise,
        slotStartTime: startTime,
        slotEndTime: endTime,
        idempotencyKey,
      };

      await apiFetch<any>('/api/v1/bookings', {
        method: 'POST',
        body: payload,
      });

      router.push('/customer/bookings');
    } catch (err: any) {
      setError(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/customer/dashboard" className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <span className="text-xs font-bold text-slate-800">Create Work Booking Request</span>
        <span className="text-xs font-bold text-blue-700">Step {step} of 3</span>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Work & Trade Requirement */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Required Trade & Task Description</h2>
                <p className="text-xs text-slate-500">Describe the job requirement for verified local workers.</p>
              </div>

                <div className="space-y-1.5 text-left">
                  <label className="block text-xs font-bold text-slate-700">Assign Available Worker</label>
                  {loadingWorkers ? (
                    <p className="text-xs text-slate-500">Checking real available workers...</p>
                  ) : availableWorkers.length === 0 ? (
                    <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 space-y-1.5">
                      <p className="font-semibold">No available workers found in your selected area.</p>
                      <p>Try increasing your search radius on Discover or review your crew builder options.</p>
                      <Link href="/find-workers" className="inline-block font-bold text-blue-700 hover:underline">
                        Browse Worker Directory →
                      </Link>
                    </div>
                  ) : (
                    <select
                      value={selectedWorkerId}
                      onChange={(e) => setSelectedWorkerId(e.target.value)}
                      className="w-full text-sm rounded-xl border border-slate-300 p-2.5 focus:ring-blue-600 focus:outline-none"
                    >
                      {availableWorkers.map((w) => (
                        <option key={w.id} value={w.userId || w.id}>
                          {(w.fullName || w.headline)} — {w.primaryOccupation} (₹{(w.dailyRateExpectedPaise / 100).toFixed(0)}/day)
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div className="space-y-1.5 text-left">
                <label className="block text-xs font-bold text-slate-700">Trade Skill</label>
                <select
                  value={serviceTrade}
                  onChange={(e) => setServiceTrade(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5 focus:ring-blue-600 focus:outline-none"
                >
                  {trades.map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.label}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Work Order Title"
                value={workTitle}
                onChange={(e) => setWorkTitle(e.target.value)}
              />

              <div className="space-y-1.5 text-left">
                <label className="block text-xs font-bold text-slate-700">Detailed Scope of Work</label>
                <textarea
                  rows={3}
                  value={workDescription}
                  onChange={(e) => setWorkDescription(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5 focus:ring-blue-600 focus:outline-none"
                />
              </div>

              <div className="pt-4 flex justify-end">
                <Button variant="customer" size="md" onClick={() => setStep(2)}>
                  Continue to Schedule & Location <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Schedule & Site Location */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Worksite Schedule & Location</h2>
                <p className="text-xs text-slate-500">Define the date and worksite address.</p>
              </div>

              <Input
                label="Work Date"
                type="date"
                value={workDate}
                onChange={(e) => setWorkDate(e.target.value)}
              />

              <Input
                label="City"
                value={locationCity}
                onChange={(e) => setLocationCity(e.target.value)}
              />

              <Input
                label="Worksite Locality / Address"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
              />

              <div className="pt-4 flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button variant="customer" size="md" onClick={() => setStep(3)}>
                  Review & Cost Summary <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Cost Summary & Pessimistic Concurrency Dispatch */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Wage Agreement & Dispatch</h2>
                <p className="text-xs text-slate-500">100% of the wage goes directly to the worker. Zero platform commission.</p>
              </div>

              <Input
                label="Offered Daily Wage (in Rupees ₹)"
                type="number"
                min="500"
                max="5000"
                value={proposedDailyWage}
                onChange={(e) => setProposedDailyWage(e.target.value)}
                hint="Paid directly to worker or held in escrow upon QR check-in"
              />

              <div className="p-4 bg-slate-50 rounded-xl space-y-2 text-xs text-slate-700">
                <div className="flex justify-between font-semibold">
                  <span>Work Order:</span>
                  <span>{workTitle}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Trade:</span>
                  <span>{serviceTrade}</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Date:</span>
                  <span>{workDate} (9:00 AM – 5:00 PM)</span>
                </div>
                <div className="flex justify-between font-semibold">
                  <span>Worksite:</span>
                  <span>{locality}, {locationCity}</span>
                </div>
                <div className="pt-2 border-t border-slate-200 flex justify-between font-bold text-emerald-900 text-sm">
                  <span>Worker Take-home:</span>
                  <span>₹{proposedDailyWage}</span>
                </div>
              </div>

              <div className="p-3 bg-blue-50 rounded-xl text-[11px] text-blue-900 leading-relaxed border border-blue-100">
                🔒 <strong>Pessimistic Concurrency Lock:</strong> Once dispatched, the matching worker's calendar is locked exclusively to prevent double-booking.
              </div>

              <div className="pt-4 flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button
                  variant="customer"
                  size="md"
                  isLoading={isLoading}
                  onClick={handleCreateBooking}
                >
                  Confirm & Dispatch Booking
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
