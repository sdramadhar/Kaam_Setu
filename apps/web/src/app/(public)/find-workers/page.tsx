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
import { LiveOsmMap } from '@/components/maps/LiveOsmMap';

export default function FindWorkersPage() {
  const [trade, setTrade] = useState('ALL');
  const [cityQuery, setCityQuery] = useState('Bengaluru');
  const [radiusKm, setRadiusKm] = useState('10');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [geoNotice, setGeoNotice] = useState('');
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
      if (coords) {
        queryParams.append('lat', String(coords.latitude));
        queryParams.append('lon', String(coords.longitude));
        queryParams.append('radiusKm', radiusKm);
      }

      const res = await fetch(`/api/v1/workers/discover?${queryParams.toString()}`);
      if (!res.ok) {
        throw new Error('Unable to retrieve worker directory.');
      }
      const data = await res.json();
      setWorkers(data.workers || data.items || []);
    } catch (err: any) {
      setError(err.message || 'Worker discovery service currently unavailable.');
      setWorkers([]);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [trade, verifiedOnly, radiusKm, coords]);

  const handleUseMyLocation = () => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setGeoNotice('Browser GPS is unavailable on this device.');
      return;
    }
    setGeoNotice('Acquiring GPS location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: pos.coords.latitude, longitude: pos.coords.longitude });
        setGeoNotice(`Filtering near your GPS (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`);
      },
      () => setGeoNotice('Location permission denied. Enter an Indian city/locality below or click the map.'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSearchArea = async () => {
    if (!cityQuery.trim()) return;
    setGeoNotice('Resolving area with OpenStreetMap...');
    try {
      const res = await fetch('/api/v1/locations/geocode', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: cityQuery }),
      });
      const data = await res.json();
      if (res.ok && data?.results?.[0]) {
        setCoords({ latitude: data.results[0].latitude, longitude: data.results[0].longitude });
        setGeoNotice(`Centered on ${data.results[0].address || cityQuery}`);
      } else {
        setGeoNotice(data?.error || 'Could not resolve area.');
      }
    } catch {
      setGeoNotice('Geocoding service unreachable.');
    }
  };

  const skillOptions = [
    { code: 'ALL', label: 'All Trades' },
    { code: 'CARPENTER', label: 'Carpenter' },
    { code: 'ELECTRICIAN', label: 'Electrician' },
    { code: 'PLUMBER', label: 'Plumber' },
    { code: 'MASON', label: 'Mason / Civil' },
    { code: 'PAINTER', label: 'Painter' },
    { code: 'CLEANER', label: 'Cleaning & Sanitation' },
    { code: 'WELDER', label: 'Welder' },
    { code: 'GENERAL_HELPER', label: 'General Helper' },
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

          <div className="w-full md:w-auto flex flex-wrap items-center gap-2">
            <input
              type="text"
              value={cityQuery}
              onChange={(e) => setCityQuery(e.target.value)}
              placeholder="City or locality..."
              className="px-3 py-2 border border-slate-200 rounded-xl text-xs font-medium text-slate-800 w-40"
            />
            <Button variant="outline" size="sm" onClick={handleSearchArea}>
              Locate
            </Button>
            <Button variant="outline" size="sm" onClick={handleUseMyLocation} leftIcon={MapPin}>
              GPS
            </Button>
            <select
              value={radiusKm}
              onChange={(e) => setRadiusKm(e.target.value)}
              className="px-2.5 py-2 border border-slate-200 rounded-xl text-xs font-semibold text-slate-700 bg-white"
            >
              <option value="1">1 km</option>
              <option value="3">3 km</option>
              <option value="5">5 km</option>
              <option value="10">10 km</option>
              <option value="25">25 km</option>
            </select>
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

        {/* OpenStreetMap Interactive Discovery View */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-slate-800">
              Hyperlocal OpenStreetMap Discovery ({workers.length} matching workers)
            </span>
            <span className="text-slate-500">Click map to search an area • Worker pins include 350m privacy jitter</span>
          </div>
          {geoNotice && <p className="text-[11px] font-medium text-emerald-800">{geoNotice}</p>}
          <LiveOsmMap
            center={coords || { latitude: 12.9716, longitude: 77.5946 }}
            zoom={12}
            heightClass="h-64"
            selectedLocation={coords ? { ...coords, label: `Search Center (${radiusKm}km radius)` } : null}
            onLocationSelect={(lat, lon) => {
              setCoords({ latitude: lat, longitude: lon });
              setGeoNotice(`Map center set to (${lat.toFixed(4)}, ${lon.toFixed(4)})`);
            }}
            markers={workers
              .filter((w) => w.approximateLocation?.latitude && w.approximateLocation?.longitude)
              .map((w) => ({
                id: w.id,
                latitude: w.approximateLocation.latitude,
                longitude: w.approximateLocation.longitude,
                label: w.fullName || w.headline || 'Skilled Worker',
                subtitle: `${w.primaryOccupation} • ₹${((w.dailyRateExpectedPaise || 0) / 100).toFixed(0)}/day`,
                kind: 'worker' as const,
                radiusMeters: w.approximateLocation?.privacyJitterMeters || 350,
              }))}
          />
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
            title="No Available Workers Found"
            description="No available workers found in your selected area. Try increasing your search radius or changing your requirements."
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
