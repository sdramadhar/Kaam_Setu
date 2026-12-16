'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  MapPin,
  ArrowLeft,
  Plus,
  RefreshCw,
  Navigation,
  Star,
  AlertCircle,
} from 'lucide-react';
import { Button, Badge, Card, EmptyState } from '@/components/ui';
import { apiFetch, extractApiErrorMessage } from '@/lib/api-client';
import { LiveOsmMap } from '@/components/maps/LiveOsmMap';

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [notice, setNotice] = useState('');
  const [trackingAssignmentId, setTrackingAssignmentId] = useState<string | null>(null);
  const [trackingData, setTrackingData] = useState<any>(null);
  const [reviewWorkerId, setReviewWorkerId] = useState<string | null>(null);
  const [reviewRating, setReviewRating] = useState<number>(5);
  const [reviewComment, setReviewComment] = useState('');

  const fetchBookings = async () => {
    setIsLoading(true);
    try {
      const data = await apiFetch<any[]>('/api/v1/bookings/me');
      setBookings(Array.isArray(data) ? data : []);
    } catch {
      setBookings([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  useEffect(() => {
    if (!trackingAssignmentId) return;
    let active = true;
    const poll = async () => {
      try {
        const res = await apiFetch<any>(`/api/v1/assignments/${trackingAssignmentId}/eta`);
        if (active) setTrackingData(res);
      } catch {
        if (active) setTrackingData({ active: false, message: 'Live tracking unavailable or consent revoked.' });
      }
    };
    poll();
    const timer = setInterval(poll, 8000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [trackingAssignmentId]);

  const handleCancelBooking = async (bookingId: string) => {
    setNotice('');
    try {
      await apiFetch(`/api/v1/bookings/${bookingId}/cancel`, {
        method: 'POST',
        body: { reason: 'Cancelled by employer from bookings page' },
      });
      setNotice('Booking cancelled and job capacity reopened.');
      fetchBookings();
    } catch (err: any) {
      setNotice(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    }
  };

  const handleSubmitReview = async (workerId: string, bookingId: string) => {
    if (!reviewComment.trim()) return;
    try {
      await apiFetch(`/api/v1/workers/${workerId}/reviews`, {
        method: 'POST',
        body: { bookingId, rating: reviewRating, comment: reviewComment.trim() },
      });
      setNotice('Verified worker review submitted.');
      setReviewWorkerId(null);
      setReviewComment('');
    } catch (err: any) {
      setNotice(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/customer/dashboard" className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <span className="text-xs font-bold text-slate-800">Booking Management &amp; Live Tracking</span>
        <Link href="/customer/bookings/new">
          <Button variant="customer" size="sm" leftIcon={Plus}>
            New Booking
          </Button>
        </Link>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Work Order &amp; Booking Registry</h1>
            <p className="text-xs text-slate-500">Track worker confirmations, live OpenStreetMap transit routes, and reviews.</p>
          </div>
          <Button variant="outline" size="sm" onClick={fetchBookings} leftIcon={RefreshCw}>
            Refresh
          </Button>
        </div>

        {notice && (
          <div className="p-3 bg-blue-50 border border-blue-200 text-blue-900 text-xs rounded-xl flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{notice}</span>
          </div>
        )}

        {trackingAssignmentId && trackingData && (
          <Card className="space-y-3 border-blue-200 bg-blue-50/40">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Navigation className="w-4 h-4 text-blue-700" />
                <h2 className="text-sm font-bold text-slate-900">Live Worker Transit Tracking (Assignment {trackingAssignmentId})</h2>
              </div>
              <Button size="sm" variant="outline" onClick={() => setTrackingAssignmentId(null)}>Close Map</Button>
            </div>

            {!trackingData.active || !trackingData.locationAvailable ? (
              <p className="text-xs text-slate-600">
                {trackingData.message || 'Worker has not started consented live GPS sharing yet, or consent was stopped.'}
              </p>
            ) : (
              <>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="text-slate-500">Remaining Distance</span>
                    <div className="font-bold text-slate-900">{(trackingData.remainingDistanceMeters / 1000).toFixed(2)} km</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="text-slate-500">Road ETA</span>
                    <div className="font-bold text-blue-800">{Math.max(1, Math.round((trackingData.remainingDurationSeconds || 0) / 60))} mins</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="text-slate-500">Routing Engine</span>
                    <div className="font-bold text-slate-900">{trackingData.isRoadRoute ? 'OSRM OpenStreetMap' : 'Offline Geodesic'}</div>
                  </div>
                  <div className="p-2.5 bg-white rounded-xl border border-slate-200">
                    <span className="text-slate-500">GPS Freshness</span>
                    <div className={`font-bold ${trackingData.workerLocation?.isStale ? 'text-amber-600' : 'text-emerald-700'}`}>
                      {trackingData.workerLocation?.isStale ? `Stale (${trackingData.workerLocation.ageSeconds}s)` : 'Live (<2m)'}
                    </div>
                  </div>
                </div>
                <LiveOsmMap
                  heightClass="h-64"
                  routePolyline={trackingData.polylineCoordinates || []}
                  markers={[
                    ...(trackingData.workerLocation
                      ? [{
                          id: 'live-worker',
                          latitude: trackingData.workerLocation.latitude,
                          longitude: trackingData.workerLocation.longitude,
                          label: 'Worker Live Location',
                          subtitle: `Updated ${trackingData.workerLocation.ageSeconds ?? 0}s ago`,
                          kind: 'live_worker' as const,
                        }]
                      : []),
                    ...(trackingData.worksiteLocation
                      ? [{
                          id: 'worksite',
                          latitude: trackingData.worksiteLocation.latitude,
                          longitude: trackingData.worksiteLocation.longitude,
                          label: 'Customer Worksite',
                          kind: 'worksite' as const,
                        }]
                      : []),
                  ]}
                />
              </>
            )}
          </Card>
        )}

        {isLoading ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-700 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-500">Retrieving active bookings from PostgreSQL...</p>
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No Bookings Dispatched Yet"
            description="You have not submitted any worker bookings. Start a new booking request to connect with verified local tradespeople."
            actionText="Create Work Booking"
            onAction={() => (window.location.href = '/customer/bookings/new')}
          />
        ) : (
          <div className="space-y-4">
            {bookings.map((b) => (
              <Card key={b.id} className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">
                      {b.job?.title || `Booking Reference: ${b.id}`}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Trade: {b.job?.trade || b.trade || 'Skilled Trade'} • Worker ID: {b.workerId}
                    </p>
                  </div>
                  <Badge variant={b.status === 'CONFIRMED' ? 'success' : b.status === 'CANCELLED' || b.status === 'REJECTED' ? 'neutral' : 'warning'}>
                    {b.status}
                  </Badge>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>Shift: <strong>{b.slotStartTime ? b.slotStartTime.split('T')[0] : 'Scheduled'} (09:00 – 17:00)</strong></p>
                  <p>Agreed Wage: <strong>₹{((b.agreedWagePaise || 0) / 100).toFixed(0)}</strong> (0% worker fee)</p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="flex flex-wrap gap-2">
                    {b.status === 'CONFIRMED' && b.assignmentId && (
                      <Button
                        size="sm"
                        variant="customer"
                        leftIcon={MapPin}
                        onClick={() => setTrackingAssignmentId(b.assignmentId)}
                      >
                        Track Live Worker
                      </Button>
                    )}
                    {b.status === 'CONFIRMED' && (
                      <Button
                        size="sm"
                        variant="outline"
                        leftIcon={Star}
                        onClick={() => setReviewWorkerId(reviewWorkerId === b.workerId ? null : b.workerId)}
                      >
                        Rate Worker
                      </Button>
                    )}
                    {(b.status === 'PENDING_WORKER_ACCEPTANCE' || b.status === 'CONFIRMED') && (
                      <Button size="sm" variant="outline" onClick={() => handleCancelBooking(b.id)}>
                        Cancel Booking
                      </Button>
                    )}
                  </div>
                  <span className="text-[11px] text-slate-400">Booking #{b.id.slice(0, 12)}</span>
                </div>

                {reviewWorkerId === b.workerId && (
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-2 text-xs">
                    <div className="flex items-center gap-2">
                      <label className="font-bold text-slate-700">Rating:</label>
                      <select
                        value={reviewRating}
                        onChange={(e) => setReviewRating(Number(e.target.value))}
                        className="px-2 py-1 border border-slate-300 rounded-lg bg-white"
                      >
                        {[5, 4, 3, 2, 1].map((n) => (
                          <option key={n} value={n}>{n} Stars</option>
                        ))}
                      </select>
                    </div>
                    <input
                      type="text"
                      value={reviewComment}
                      onChange={(e) => setReviewComment(e.target.value)}
                      placeholder="Write verified feedback on work quality and punctuality..."
                      className="w-full px-3 py-2 border border-slate-300 rounded-lg bg-white"
                    />
                    <Button size="sm" variant="primary" onClick={() => handleSubmitReview(b.workerId, b.id)}>
                      Submit Verified Review
                    </Button>
                  </div>
                )}
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
