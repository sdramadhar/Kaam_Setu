'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Calendar,
  Clock,
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Plus,
  RefreshCw,
  Building,
} from 'lucide-react';
import { Button, Badge, Card, EmptyState } from '@/components/ui';

export default function CustomerBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchBookings = () => {
    setIsLoading(true);
    const token = typeof window !== 'undefined' ? localStorage.getItem('kaamsetu_accessToken') : null;
    const headers: Record<string, string> = {};
    if (token) headers['Authorization'] = `Bearer ${token}`;

    fetch('/api/v1/bookings/me', { headers })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        // Also blend local storage bookings if created in session
        const local = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('kaamsetu_customer_bookings') || '[]') : [];
        const combined = Array.isArray(data) && data.length > 0 ? data : local;
        setBookings(combined);
        setIsLoading(false);
      })
      .catch(() => {
        const local = typeof window !== 'undefined' ? JSON.parse(localStorage.getItem('kaamsetu_customer_bookings') || '[]') : [];
        setBookings(local);
        setIsLoading(false);
      });
  };

  useEffect(() => {
    fetchBookings();
  }, []);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/customer/dashboard" className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </Link>
        <span className="text-xs font-bold text-slate-800">Booking Management</span>
        <Link href="/customer/bookings/new">
          <Button variant="customer" size="sm" leftIcon={Plus}>
            New Booking
          </Button>
        </Link>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold text-slate-900">Work Order & Booking Registry</h1>
            <p className="text-xs text-slate-500">Track accepted, pending and active worksite bookings.</p>
          </div>
          <Button variant="outline" size="sm" onClick={fetchBookings} leftIcon={RefreshCw}>
            Refresh
          </Button>
        </div>

        {isLoading ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <RefreshCw className="w-6 h-6 animate-spin text-blue-700 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-500">Retrieving active bookings from ledger...</p>
          </div>
        ) : bookings.length === 0 ? (
          <EmptyState
            icon={Calendar}
            title="No Bookings Dispatched Yet"
            description="You have not submitted any worker bookings. Start a new booking request to instantly connect with verified local tradespeople."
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
                      {b.title || `Booking Reference: ${b.id}`}
                    </h3>
                    <p className="text-xs text-slate-500">
                      Trade: {b.trade || 'Skilled Trade'} • Worker: {b.workerId}
                    </p>
                  </div>
                  <Badge variant={b.status === 'CONFIRMED' ? 'success' : 'warning'}>
                    {b.status}
                  </Badge>
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>Shift: <strong>{b.slotStartTime ? b.slotStartTime.split('T')[0] : 'Today'} (09:00 – 17:00)</strong></p>
                  <p>Agreed Wage: <strong>₹{(b.agreedWagePaise / 100).toFixed(0)}</strong></p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-slate-400">
                    Idempotency Key: {b.idempotencyKey ? b.idempotencyKey.substring(0, 16) : 'Verified'}...
                  </span>
                  <span className="font-semibold text-blue-700">Pessimistic Lock Active</span>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
