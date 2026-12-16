'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Briefcase, CheckCircle2, Star, RefreshCw, AlertCircle } from 'lucide-react';
import { Button, Badge } from '@/components/ui';
import { LiveOsmMap } from '@/components/maps/LiveOsmMap';

export default function WorkerProfileViewPage({ params }: { params: { id: string } }) {
  const [worker, setWorker] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetch(`/api/v1/workers/${encodeURIComponent(params.id)}`)
      .then(async (res) => {
        const data = await res.json();
        if (!res.ok) throw new Error(data?.error || 'Worker profile not found');
        setWorker(data.worker || data);
      })
      .catch((err: any) => setError(err?.message || 'Unable to load worker profile.'))
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/find-workers" className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 hover:text-emerald-900">
          <ArrowLeft className="w-4 h-4" /> Back to Directory
        </Link>
        <span className="text-xs font-bold text-slate-500">Worker Profile</span>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 space-y-6">
        {loading ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-10 text-center">
            <RefreshCw className="w-6 h-6 animate-spin text-emerald-800 mx-auto mb-2" />
            <p className="text-xs text-slate-500">Loading verified worker profile from PostgreSQL...</p>
          </div>
        ) : error || !worker ? (
          <div className="bg-white rounded-2xl border border-red-200 p-8 text-center space-y-3">
            <AlertCircle className="w-7 h-7 text-red-600 mx-auto" />
            <h1 className="text-base font-bold text-slate-900">Worker Profile Unavailable</h1>
            <p className="text-xs text-slate-600">{error || 'No matching worker record found.'}</p>
            <Link href="/find-workers" className="inline-block">
              <Button variant="outline" size="sm">Return to Worker Directory</Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
              <div className="w-20 h-20 rounded-2xl bg-emerald-800 text-white font-bold text-2xl flex items-center justify-center shadow-md">
                {(worker.fullName || 'KS').slice(0, 2).toUpperCase()}
              </div>
              <div className="text-center sm:text-left flex-1">
                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                  <h1 className="text-xl font-black text-slate-900">{worker.fullName}</h1>
                  {worker.verificationStatus === 'VERIFIED' ? (
                    <Badge variant="success" icon={ShieldCheck}>
                      Verified
                    </Badge>
                  ) : (
                    <Badge variant="neutral">
                      {worker.verificationStatus || 'UNVERIFIED'}
                    </Badge>
                  )}
                  <Badge variant={worker.availabilityStatus === 'AVAILABLE' ? 'emerald' : 'neutral'}>
                    {worker.availabilityStatus}
                  </Badge>
                </div>
                <p className="text-xs font-semibold text-emerald-800 mt-1">
                  {worker.headline || worker.primaryOccupation}
                </p>
                <p className="text-xs text-slate-500 mt-2">
                  Privacy Protection Active: Exact phone number and residential address are withheld until booking confirmation.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-b border-slate-100 py-4 text-xs text-slate-700">
              <div>
                <p className="text-slate-400 uppercase font-bold text-[10px]">Expected Rates</p>
                <p className="font-bold text-slate-900 mt-1">
                  ₹{((worker.dailyRateExpectedPaise || 0) / 100).toFixed(0)} / day
                </p>
                <p className="text-[11px] text-slate-500">
                  ~₹{((worker.hourlyRateExpectedPaise || 0) / 100).toFixed(0)} / hr
                </p>
              </div>
              <div>
                <p className="text-slate-400 uppercase font-bold text-[10px]">Experience &amp; Completed</p>
                <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1">
                  <Briefcase className="w-3.5 h-3.5 text-emerald-700" /> {worker.experienceYears} yrs experience
                </p>
                <p className="text-[11px] text-slate-500">{worker.completedJobsCount || 0} completed jobs</p>
              </div>
              <div>
                <p className="text-slate-400 uppercase font-bold text-[10px]">Verified Ratings</p>
                <p className="font-semibold text-slate-900 mt-1 flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500" />
                  {worker.totalReviewsCount > 0 ? `${worker.averageRating} / 5 (${worker.totalReviewsCount})` : 'No reviews yet'}
                </p>
                <p className="text-[11px] text-emerald-800 flex items-center gap-1">
                  <CheckCircle2 className="w-3 h-3" /> 0% Worker Commission
                </p>
              </div>
            </div>

            {Array.isArray(worker.skills) && worker.skills.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">Registered Skills</p>
                <div className="flex flex-wrap gap-2">
                  {worker.skills.map((s: string) => (
                    <Badge key={s} variant="neutral" size="sm">{s}</Badge>
                  ))}
                </div>
              </div>
            )}

            {worker.approximateLocation && (
              <div className="space-y-2">
                <p className="text-xs font-bold text-slate-700">
                  Approximate Service Area (~{worker.approximateLocation.privacyJitterMeters || 350}m Privacy Circle)
                </p>
                <LiveOsmMap
                  center={{ latitude: worker.approximateLocation.latitude, longitude: worker.approximateLocation.longitude }}
                  zoom={13}
                  heightClass="h-52"
                  markers={[
                    {
                      id: worker.id,
                      latitude: worker.approximateLocation.latitude,
                      longitude: worker.approximateLocation.longitude,
                      label: `${worker.fullName} (Approximate Service Zone)`,
                      kind: 'worker',
                      radiusMeters: worker.approximateLocation.privacyJitterMeters || 350,
                    },
                  ]}
                />
              </div>
            )}

            <div className="space-y-2">
              <h2 className="text-sm font-bold text-slate-900">Employer Reviews</h2>
              {Array.isArray(worker.reviews) && worker.reviews.length > 0 ? (
                <div className="space-y-2">
                  {worker.reviews.map((rev: any) => (
                    <div key={rev.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                      <div className="flex items-center justify-between font-bold text-slate-900">
                        <span>{rev.reviewerName}</span>
                        <span>★ {rev.rating}/5</span>
                      </div>
                      <p className="text-slate-600 mt-1">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">No verified employer reviews recorded yet for this worker.</p>
              )}
            </div>

            <div className="space-y-3 pt-2 border-t border-slate-100">
              <h2 className="text-sm font-bold text-slate-900">Book This Worker</h2>
              <p className="text-xs text-slate-500 leading-relaxed">
                Proceed to the Customer Booking Wizard to schedule a shift with capacity reservation and digital work agreement.
              </p>
              <div className="pt-1 flex flex-col sm:flex-row gap-3">
                <Link href={`/customer/bookings/new?workerId=${encodeURIComponent(worker.userId || worker.id)}`} className="w-full sm:w-auto">
                  <Button variant="customer" size="md" className="w-full">
                    Book {worker.fullName}
                  </Button>
                </Link>
                <Link href="/customer/register" className="w-full sm:w-auto">
                  <Button variant="outline" size="md" className="w-full">
                    Create Customer Account
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
