'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  User,
  Hammer,
  DollarSign,
  MapPin,
  Clock,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';
import { Button, Input, SkillChip, Card } from '@/components/ui';
import { apiFetch, extractApiErrorMessage } from '@/lib/api-client';
import { LiveOsmMap } from '@/components/maps/LiveOsmMap';

export default function WorkerOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Form State
  const [fullName, setFullName] = useState('');
  const [language, setLanguage] = useState('en');
  const [selectedSkills, setSelectedSkills] = useState<string[]>(['CARPENTER']);
  const [experienceYears, setExperienceYears] = useState('3');
  const [workType, setWorkType] = useState('FULL_DAY');
  const [dailyWage, setDailyWage] = useState('950');
  const [city, setCity] = useState('Bengaluru');
  const [locality, setLocality] = useState('Whitefield');
  const [serviceRadiusKm, setServiceRadiusKm] = useState('15');
  const [availabilityStatus, setAvailabilityStatus] = useState('AVAILABLE');
  const [discoverabilityConsent, setDiscoverabilityConsent] = useState(true);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState('Use GPS or click the OpenStreetMap pin to set your service area.');

  const availableSkills = [
    { code: 'CARPENTER', label: 'Carpenter (बढ़ई / ಬಡಗಿ)' },
    { code: 'ELECTRICIAN', label: 'Electrician (इलेक्ट्रिशियन)' },
    { code: 'PLUMBER', label: 'Plumber (नलसाज / ಪ್ಲಂಬರ್)' },
    { code: 'MASON', label: 'Masonry / Civil (राजमिस्त्री)' },
    { code: 'PAINTER', label: 'Painting (रंगाई / ಪೇಂಟಿಂಗ್)' },
    { code: 'CLEANER', label: 'Cleaning (सफाई कर्मी)' },
    { code: 'WELDER', label: 'Welding (वेल्डिंग)' },
    { code: 'GENERAL_HELPER', label: 'General Helper (मजदूरी)' },
  ];

  const handleCaptureGps = () => {
    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setGeoStatus('Browser GPS unsupported; enter locality or click on map.');
      return;
    }
    setGeoStatus('Requesting GPS location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({ latitude: Number(pos.coords.latitude.toFixed(6)), longitude: Number(pos.coords.longitude.toFixed(6)) });
        setGeoStatus(`GPS captured (${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)})`);
      },
      () => setGeoStatus('Location permission denied. Click "Lookup Coordinates" or click on the map below.'),
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleLookupArea = async () => {
    setGeoStatus('Resolving locality coordinates via OpenStreetMap...');
    try {
      const res = await apiFetch<any>('/api/v1/locations/geocode', {
        method: 'POST',
        body: { query: `${locality}, ${city}, India` },
      });
      if (res?.results?.[0]) {
        setCoords({ latitude: res.results[0].latitude, longitude: res.results[0].longitude });
        setGeoStatus(`Resolved: ${res.results[0].address || `${locality}, ${city}`}`);
      } else {
        setGeoStatus('Area not found. Click directly on the map to set your service area.');
      }
    } catch {
      setGeoStatus('Geocoding unavailable right now. Click directly on the map below.');
    }
  };

  const toggleSkill = (code: string) => {
    if (selectedSkills.includes(code)) {
      if (selectedSkills.length > 1) {
        setSelectedSkills(selectedSkills.filter((s) => s !== code));
      }
    } else {
      setSelectedSkills([...selectedSkills, code]);
    }
  };

  const handleCompleteOnboarding = async () => {
    setIsLoading(true);
    setErrorMessage('');

    try {
      const payload: Record<string, any> = {
        ...(fullName.trim() ? { fullName: fullName.trim() } : {}),
        headline: `${selectedSkills[0]} Specialist (${experienceYears}+ Years)`,
        primaryOccupation: selectedSkills[0],
        skills: selectedSkills.map((s) => ({ skillCode: s, proficiency: 'EXPERT' })),
        experienceYears: Number(experienceYears),
        dailyRateExpectedPaise: Number(dailyWage) * 100,
        hourlyRateExpectedPaise: Math.round((Number(dailyWage) * 100) / 8),
        availabilityStatus,
        serviceRadiusMeters: Number(serviceRadiusKm) * 1000,
        locationConsentGranted: discoverabilityConsent,
        ...(coords ? { currentLocation: coords } : {}),
      };

      await apiFetch('/api/v1/workers/me/profile', {
        method: 'PUT',
        body: payload,
      });

      if (typeof window !== 'undefined') {
        const localProfile = {
          name: fullName || 'Skilled Artisan',
          primarySkill: selectedSkills[0],
          experienceYears,
          dailyWage,
          city,
          availabilityStatus,
        };
        localStorage.setItem('kaamsetu_worker_profile', JSON.stringify(localProfile));
      }

      router.push('/worker/dashboard');
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/worker/dashboard" className="text-xs font-semibold text-emerald-800 hover:text-emerald-900 inline-flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Save & Exit
        </Link>
        <span className="text-xs font-bold text-slate-700">Worker Profile Onboarding</span>
        <span className="text-xs font-bold text-emerald-800">Step {step} of 5</span>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          {errorMessage && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Step 1: Personal Details */}
          {step === 1 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Personal Information</h2>
                <p className="text-xs text-slate-500">Provide legal identification details for work agreements.</p>
              </div>

              <Input
                label="Full Legal Name"
                placeholder="e.g. Ramesh Kumar"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />

              <div className="space-y-1.5 text-left">
                <label className="block text-xs font-bold text-slate-700">Preferred Language</label>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5 focus:ring-emerald-600 focus:outline-none"
                >
                  <option value="en">English</option>
                  <option value="hi">हिन्दी (Hindi)</option>
                  <option value="kn">ಕನ್ನಡ (Kannada)</option>
                </select>
              </div>

              <div className="pt-4 flex justify-end">
                <Button variant="primary" size="md" onClick={() => setStep(2)}>
                  Continue to Skills <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 2: Trade Skills */}
          {step === 2 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Skills & Trade Selection</h2>
                <p className="text-xs text-slate-500">Select trades you are skilled to execute.</p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                {availableSkills.map((sk) => (
                  <button
                    key={sk.code}
                    type="button"
                    onClick={() => toggleSkill(sk.code)}
                    className={`p-3 text-left rounded-xl border text-xs font-semibold transition ${
                      selectedSkills.includes(sk.code)
                        ? 'bg-emerald-50 border-emerald-600 text-emerald-950 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {sk.label}
                  </button>
                ))}
              </div>

              <div className="pt-4 flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button variant="primary" size="md" onClick={() => setStep(3)}>
                  Continue to Rates <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 3: Experience & Wage */}
          {step === 3 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Experience & Expected Wages</h2>
                <p className="text-xs text-slate-500">Set fair market rates. Workers keep 100% of wages.</p>
              </div>

              <Input
                label="Years of Practical Experience"
                type="number"
                min="0"
                max="50"
                value={experienceYears}
                onChange={(e) => setExperienceYears(e.target.value)}
              />

              <Input
                label="Expected Daily Wage (in Rupees ₹)"
                type="number"
                min="500"
                max="5000"
                value={dailyWage}
                onChange={(e) => setDailyWage(e.target.value)}
                hint="Standard 8-hour workday rate"
              />

              <div className="pt-4 flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button variant="primary" size="md" onClick={() => setStep(4)}>
                  Continue to Location <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 4: Service Radius & Location */}
          {step === 4 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Service Location & Radius</h2>
                <p className="text-xs text-slate-500">Set travel radius. Exact address is never shown publicly.</p>
              </div>

              <Input
                label="Primary City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />

              <Input
                label="Locality / Hub"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
              />

              <div className="space-y-2">
                <div className="flex flex-wrap gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={handleCaptureGps}>
                    Use Browser GPS
                  </Button>
                  <Button type="button" variant="outline" size="sm" onClick={handleLookupArea}>
                    Lookup Area Coordinates
                  </Button>
                </div>
                <p className="text-[11px] text-slate-500">{geoStatus}</p>
                <LiveOsmMap
                  center={coords || { latitude: 12.9716, longitude: 77.5946 }}
                  zoom={12}
                  heightClass="h-48"
                  selectedLocation={coords ? { ...coords, label: `${locality}, ${city}` } : null}
                  onLocationSelect={(lat, lon) => {
                    setCoords({ latitude: lat, longitude: lon });
                    setGeoStatus(`Selected coordinates: ${lat.toFixed(4)}, ${lon.toFixed(4)}`);
                  }}
                />
              </div>

              <div className="space-y-1.5 text-left">
                <label className="block text-xs font-bold text-slate-700">Travel Radius</label>
                <select
                  value={serviceRadiusKm}
                  onChange={(e) => setServiceRadiusKm(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5 focus:ring-emerald-600 focus:outline-none"
                >
                  <option value="5">Within 5 km</option>
                  <option value="15">Within 15 km (Recommended)</option>
                  <option value="30">Within 30 km</option>
                </select>
              </div>

              <div className="pt-4 flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(3)}>
                  Back
                </Button>
                <Button variant="primary" size="md" onClick={() => setStep(5)}>
                  Review & Consent <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {/* Step 5: Review & Consent */}
          {step === 5 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Review & Discoverability Consent</h2>
                <p className="text-xs text-slate-500">Confirm settings to appear in local customer discovery.</p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl space-y-2 text-xs text-slate-700">
                <p><strong>Primary Skill:</strong> {selectedSkills.join(', ')}</p>
                <p><strong>Daily Wage Rate:</strong> ₹{dailyWage} / day</p>
                <p><strong>Experience:</strong> {experienceYears} Years</p>
                <p><strong>Service Location:</strong> {locality}, {city} ({serviceRadiusKm}km)</p>
                <p><strong>Availability:</strong> {availabilityStatus}</p>
              </div>

              <label className="flex items-start gap-2 text-xs text-slate-700 pt-2 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={discoverabilityConsent}
                  onChange={(e) => setDiscoverabilityConsent(e.target.checked)}
                  className="mt-0.5 rounded text-emerald-800 focus:ring-emerald-600"
                />
                <span>
                  I consent to making my profile discoverable to local employers on Kaam Setu under standard 0% platform commission terms.
                </span>
              </label>

              <div className="pt-4 flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(4)}>
                  Back
                </Button>
                <Button
                  variant="primary"
                  size="md"
                  isLoading={isLoading}
                  onClick={handleCompleteOnboarding}
                >
                  Complete Onboarding & Enter Portal
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
