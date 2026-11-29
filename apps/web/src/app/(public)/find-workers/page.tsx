'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  Search,
  MapPin,
  Filter,
  ShieldCheck,
  Star,
  Briefcase,
  AlertCircle,
  ArrowRight,
  ArrowLeft,
  RefreshCw,
  UserCheck,
} from 'lucide-react';
import { Button, Badge, Card, EmptyState } from '@/components/ui';

export default function FindWorkersPage() {
  const [trade, setTrade] = useState('ALL');
  const [city, setCity] = useState('Bengaluru');
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [workers, setWorkers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchWorkers = async () => {
    setIsLoading(true);
    setError('');
    try {
      const queryParams = new URLSearchParams();
      if (trade !== 'ALL') queryParams.append('trade', trade);
      if (verifiedOnly) queryParams.append('verifiedOnly', 'true');

      const res = await fetch(`/api/v1/workers/discover?${queryParams.toString()}`);
      if (!res.ok) {
        throw new Error('Unable to retrieve worker directory.');
      }
      const data = await res.json();
      setWorkers(data.items || []);
    } catch (err: any) {
      setError(err.message || 'Worker discovery service currently unavailable.');
      setWorkers([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, [trade, verifiedOnly]);

  const skillOptions = [
    { code: 'ALL', label: 'All Trades' },
    { code: 'CARPENTRY', label: 'Carpentry' },
    { code: 'ELECTRICAL', label: 'Electrical' },
    { code: 'PLUMBING', label: 'Plumbing' },
    { code: 'MASONRY', label: 'Masonry' },
    { code: 'PAINTING', label: 'Painting' },
    { code: 'CLEANING', label: 'Cleaning & Sanitation' },
    { code: 'WELDING', label: 'Welding' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="sticky top-0 z-40 bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 hover:text-emerald-900">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <h1 className="text-sm font-bold text-slate-900">Find Verified Skilled Workers</h1>
        <Link href="/customer/register" className="text-xs font-bold text-blue-700 hover:underline">
          Employer Portal
        </Link>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 space-y-6">
        {/* Search & Filter Bar */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center gap-4">
          <div className="flex-1 w-full flex items-center gap-2 border border-slate-200 rounded-xl px-3 py-2">
            <Search className="w-4 h-4 text-slate-400" />
            <select
              value={trade}
              onChange={(e) => setTrade(e.target.value)}
              className="w-full text-xs sm:text-sm font-medium bg-transparent focus:outline-none text-slate-800"
            >
              {skillOptions.map((opt) => (
                <option key={opt.code} value={opt.code}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full md:w-auto flex items-center gap-2">
            <div className="flex items-center gap-1.5 px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 bg-slate-50">
              <MapPin className="w-3.5 h-3.5 text-slate-500" />
              <span>{city} (30km Radius)</span>
            </div>
            <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-700 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => setVerifiedOnly(e.target.checked)}
                className="rounded text-emerald-800 focus:ring-emerald-600 w-4 h-4"
              />
              <span>Verified Only</span>
            </label>
            <Button variant="outline" size="sm" onClick={fetchWorkers} leftIcon={RefreshCw}>
              Refresh
            </Button>
          </div>
        </div>

        {/* Directory Results */}
        {isLoading ? (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <RefreshCw className="w-6 h-6 animate-spin text-emerald-800 mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-500">Querying verified active workers...</p>
          </div>
        ) : error ? (
          <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </div>
        ) : workers.length === 0 ? (
          /* Legitimate Zero Demo Data Empty State */
          <EmptyState
            icon={Briefcase}
            title="No Workers Currently Available"
            description="There are currently no active verified workers available in this trade and radius. Please select another category or check back shortly."
            actionText="Browse All Trades"
            onAction={() => setTrade('ALL')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workers.map((w) => (
              <Card key={w.id} className="space-y-4 hover:border-emerald-200 transition">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{w.headline || 'Verified Skilled Artisan'}</h3>
                    <p className="text-xs text-slate-500 font-medium">{w.primaryOccupation}</p>
                  </div>
                  {w.verificationStatus === 'VERIFIED' && (
                    <Badge variant="success" icon={ShieldCheck}>
                      Verified
                    </Badge>
                  )}
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <p>Experience: <strong>{w.experienceYears} Years</strong></p>
                  <p>Expected Daily Wage: <strong>₹{(w.dailyRateExpectedPaise / 100).toFixed(0)}</strong></p>
                  <p className="text-[11px] text-slate-400">
                    Location: Protected (~{w.approximateLocation?.privacyJitterMeters || 350}m Privacy Jitter)
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-emerald-800">
                    {w.availabilityStatus}
                  </span>
                  <Link
                    href={`/workers/${w.id}`}
                    className="text-xs font-bold text-emerald-800 hover:text-emerald-950 inline-flex items-center gap-1"
                  >
                    View Profile <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </Card>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
