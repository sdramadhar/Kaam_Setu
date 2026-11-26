'use client';

import React, { useState, useEffect } from 'react';
import {
  Briefcase,
  MapPin,
  Mic,
  ShieldCheck,
  AlertTriangle,
  Clock,
  CheckCircle,
  Navigation,
  CreditCard,
  QrCode,
  Radio,
  Volume2,
  Users,
  Compass,
  ArrowRight,
  Sparkles,
  PhoneCall,
  Activity,
} from 'lucide-react';
import {
  SupportedLanguage,
  UserRole,
  TradeCategory,
  JobStatus,
  AssignmentStatus,
} from '@shramsetu/shared-types';
import { getTranslation } from '@shramsetu/i18n';
import { calculateNetEarnings } from '@shramsetu/config';
import { SEED_JOBS, SEED_WORKERS } from '@shramsetu/database';
import { SandboxRoutingAdapter } from '@shramsetu/provider-adapters';

export default function HomePage() {
  const [language, setLanguage] = useState<SupportedLanguage>(SupportedLanguage.EN);
  const [role, setRole] = useState<UserRole>(UserRole.WORKER);
  const [activeTab, setActiveTab] = useState<'jobs' | 'passport' | 'dispatch' | 'tracking' | 'sos' | 'telemetry'>('jobs');
  
  // Nearby Jobs Filter State
  const [searchRadius, setSearchRadius] = useState<number>(10000);
  const [selectedTrade, setSelectedTrade] = useState<string>('ALL');

  // Voice AI Simulation State
  const [voiceQuery, setVoiceQuery] = useState<string>('Mujhe kal Whitefield me painting ka kaam chahiye');
  const [detectedIntent, setDetectedIntent] = useState<{ trade: string; location: string; confidence: number } | null>({
    trade: 'PAINTING',
    location: 'Whitefield, Bengaluru',
    confidence: 0.94,
  });
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);

  // Dispatch Simulator State
  const [dispatchTimer, setDispatchTimer] = useState<number>(84);
  const [assignmentState, setAssignmentState] = useState<AssignmentStatus>(AssignmentStatus.OFFERED);
  const [workerSimDistance, setWorkerSimDistance] = useState<number>(1800);
  const [geofenceCheckedIn, setGeofenceCheckedIn] = useState<boolean>(false);
  const [sosActive, setSosActive] = useState<boolean>(false);

  // Health Telemetry State
  const [healthStatus, setHealthStatus] = useState<any>({
    status: 'ONLINE',
    apiGateway: 'HEALTHY (Port 4000)',
    postgis: 'CONNECTED (PostgreSQL 16)',
    redis: 'CONNECTED (Redis 7.2)',
    aiEngine: 'ONLINE (FastAPI Port 8000)',
  });

  const t = getTranslation(language);

  // Dispatch 90-second countdown effect
  useEffect(() => {
    if (assignmentState === AssignmentStatus.OFFERED && dispatchTimer > 0) {
      const interval = setInterval(() => {
        setDispatchTimer((prev) => (prev > 0 ? prev - 1 : 0));
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [assignmentState, dispatchTimer]);

  // Voice speech synthesis simulation
  const handleVoicePlay = () => {
    setIsSpeaking(true);
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(voiceQuery);
      utterance.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    } else {
      setTimeout(() => setIsSpeaking(false), 2000);
    }
  };

  // Simulating journey movement towards worksite
  const handleSimulateMovement = () => {
    if (workerSimDistance > 50) {
      setWorkerSimDistance((prev) => Math.max(0, prev - 450));
      if (workerSimDistance <= 500) {
        setAssignmentState(AssignmentStatus.ARRIVED);
      } else {
        setAssignmentState(AssignmentStatus.EN_ROUTE);
      }
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      {/* 1. Header / Navigation Shell */}
      <header className="sticky top-0 z-50 bg-[#103F32] text-white shadow-md border-b border-[#16936A]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#16936A] flex items-center justify-center font-bold text-xl shadow-inner">
              श
            </div>
            <div>
              <span className="font-extrabold text-xl tracking-tight text-white flex items-center gap-2">
                ShramSetu AI
                <span className="text-xs px-2 py-0.5 rounded-full bg-[#F59E0B] text-slate-900 font-bold uppercase tracking-wider">
                  Pilot v1.0
                </span>
              </span>
              <p className="text-xs text-emerald-200 hidden sm:block">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Language Selector */}
            <div className="flex items-center bg-emerald-950/60 p-1 rounded-lg border border-emerald-700/50">
              <button
                onClick={() => setLanguage(SupportedLanguage.EN)}
                className={`px-2.5 py-1 text-xs font-semibold rounded ${
                  language === 'en'
                    ? 'bg-[#16936A] text-white'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage(SupportedLanguage.HI)}
                className={`px-2.5 py-1 text-xs font-semibold rounded ${
                  language === 'hi'
                    ? 'bg-[#16936A] text-white'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => setLanguage(SupportedLanguage.KN)}
                className={`px-2.5 py-1 text-xs font-semibold rounded ${
                  language === 'kn'
                    ? 'bg-[#16936A] text-white'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>

            {/* Role Switcher */}
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="bg-emerald-950/80 border border-emerald-700/50 text-emerald-100 text-xs rounded-lg px-2.5 py-1.5 font-medium focus:ring-2 focus:ring-[#16936A] outline-none"
            >
              <option value={UserRole.WORKER}>Role: Worker (श्रमिक)</option>
              <option value={UserRole.INDIVIDUAL_EMPLOYER}>Role: Employer (नियोक्ता)</option>
              <option value={UserRole.CONTRACTOR}>Role: Contractor (ठेकेदार)</option>
              <option value={UserRole.SUPER_ADMIN}>Role: Admin Desk</option>
            </select>
          </div>
        </div>
      </header>

      {/* 2. Hero Section & Voice-First AI Search */}
      <section className="bg-gradient-to-b from-[#103F32] via-[#0F352B] to-[#0A261F] text-white pt-10 pb-16 px-4 sm:px-6 lg:px-8 border-b border-emerald-900">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/80 border border-emerald-600/50 text-emerald-300 text-xs font-medium">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            Hyperlocal PostGIS Dispatch Active across Bengaluru
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {t.heroTitle}
          </h1>
          <p className="text-base sm:text-lg text-emerald-100/80 max-w-2xl mx-auto">
            {t.heroSubtitle}
          </p>

          {/* Multilingual Voice AI Copilot Bar */}
          <div className="mt-8 max-w-2xl mx-auto bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-2xl flex flex-col sm:flex-row items-center gap-2">
            <div className="flex items-center gap-2 flex-1 w-full px-3 py-2 bg-white/15 rounded-xl">
              <Mic className="w-5 h-5 text-[#F59E0B] animate-bounce" />
              <input
                type="text"
                value={voiceQuery}
                onChange={(e) => setVoiceQuery(e.target.value)}
                placeholder={t.voicePromptPlaceholder}
                className="bg-transparent text-white placeholder-emerald-200/60 text-sm focus:outline-none flex-1 w-full font-medium"
              />
              <button
                onClick={handleVoicePlay}
                title="Play Audio Readout"
                className="p-1.5 rounded-lg bg-emerald-800/80 hover:bg-emerald-700 text-white"
              >
                <Volume2 className={`w-4 h-4 ${isSpeaking ? 'text-[#F59E0B] animate-spin' : ''}`} />
              </button>
            </div>
            <button
              onClick={() => {
                setDetectedIntent({
                  trade: 'PAINTING',
                  location: 'Whitefield, Bengaluru',
                  confidence: 0.96,
                });
                setActiveTab('jobs');
              }}
              className="w-full sm:w-auto px-5 py-3 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white font-bold text-sm shadow-lg flex items-center justify-center gap-2 transition"
            >
              <Sparkles className="w-4 h-4 text-[#F59E0B]" />
              Ask Rozgar Copilot
            </button>
          </div>

          {detectedIntent && (
            <div className="inline-flex items-center gap-3 text-xs bg-emerald-900/60 border border-emerald-500/30 px-4 py-1.5 rounded-full text-emerald-200">
              <span>🎯 Trade: <strong>{detectedIntent.trade}</strong></span>
              <span>📍 Locus: <strong>{detectedIntent.location}</strong></span>
              <span>⚡ Match Confidence: <strong>{Math.round(detectedIntent.confidence * 100)}%</strong></span>
            </div>
          )}
        </div>
      </section>

      {/* 3. Interactive Multi-Role Workstation Tabs */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex-1 w-full">
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2 pb-2">
          {[
            { id: 'jobs', label: t.nearbyJobs, icon: MapPin },
            { id: 'passport', label: t.digitalSkillPassport, icon: QrCode },
            { id: 'dispatch', label: t.liveDispatch, icon: Radio },
            { id: 'tracking', label: t.liveJourneyTracking, icon: Navigation },
            { id: 'sos', label: t.emergencySOS, icon: AlertTriangle, emergency: true },
            { id: 'telemetry', label: t.systemHealth, icon: Activity },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition whitespace-nowrap ${
                  isActive
                    ? tab.emergency
                      ? 'bg-red-600 text-white shadow'
                      : 'bg-[#103F32] text-white shadow'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${tab.emergency && !isActive ? 'text-red-500' : ''}`} />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB 1: Nearby Jobs Radar */}
        {activeTab === 'jobs' && (
          <div className="mt-6 space-y-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <Compass className="w-6 h-6 text-[#16936A]" />
                <div>
                  <h3 className="font-bold text-slate-800">
                    {t.searchRadius}: {(searchRadius / 1000).toFixed(0)} km
                  </h3>
                  <p className="text-xs text-slate-500">
                    PostGIS ST_DWithin geodesic calculation around Bengaluru
                  </p>
                </div>
              </div>

              <input
                type="range"
                min="1000"
                max="25000"
                step="1000"
                value={searchRadius}
                onChange={(e) => setSearchRadius(Number(e.target.value))}
                className="w-full md:w-64 accent-[#16936A]"
              />

              <div className="flex gap-2 w-full md:w-auto overflow-x-auto">
                {['ALL', 'MASONRY', 'CARPENTRY', 'PAINTING'].map((trade) => (
                  <button
                    key={trade}
                    onClick={() => setSelectedTrade(trade)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold ${
                      selectedTrade === trade
                        ? 'bg-[#16936A] text-white'
                        : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    {trade}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {SEED_JOBS.filter(
                (j) => selectedTrade === 'ALL' || j.trade === selectedTrade
              ).map((job) => {
                // Calculate Net Earnings
                const net = calculateNetEarnings(job.wageOfferedPaise, 4200);
                return (
                  <div
                    key={job.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                  >
                    <div className="space-y-3">
                      <div className="flex items-start justify-between gap-2">
                        <span className="px-2.5 py-1 rounded-md bg-emerald-50 text-[#16936A] border border-emerald-200 text-xs font-bold uppercase">
                          {job.trade}
                        </span>
                        <span className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          4.2 km away
                        </span>
                      </div>

                      <h4 className="font-bold text-slate-900 leading-snug">
                        {job.title}
                      </h4>
                      <p className="text-xs text-slate-600 line-clamp-2">
                        {job.description}
                      </p>

                      <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 space-y-1.5">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Gross Wage Offered:</span>
                          <span className="font-bold text-slate-900">
                            ₹{(job.wageOfferedPaise / 100).toFixed(0)}/day
                          </span>
                        </div>
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-500">Estimated Bus Transit:</span>
                          <span className="font-medium text-amber-700">
                            -₹{(net.travelCostPaise / 100).toFixed(0)} ({net.commuteMinutes} min)
                          </span>
                        </div>
                        <div className="pt-1 border-t border-slate-200 flex justify-between text-xs">
                          <span className="font-bold text-[#103F32]">
                            {t.netTakeHome}:
                          </span>
                          <span className="font-extrabold text-[#16936A] text-sm">
                            ₹{(net.netEarningsPaise / 100).toFixed(0)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                      <div className="text-xs text-slate-500">
                        Worksite: <strong>{job.worksite?.landmark || 'Bangalore'}</strong>
                      </div>
                      <button
                        onClick={() => {
                          setActiveTab('dispatch');
                          setAssignmentState(AssignmentStatus.OFFERED);
                        }}
                        className="px-3.5 py-1.5 rounded-lg bg-[#16936A] hover:bg-[#13805B] text-white text-xs font-bold transition flex items-center gap-1"
                      >
                        Apply Now
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 2: Digital Skill Passport */}
        {activeTab === 'passport' && (
          <div className="mt-6 max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden">
            <div className="bg-gradient-to-r from-[#103F32] to-[#16936A] p-6 text-white flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Government e-Shram & Skill India Compatible
                </span>
                <h3 className="text-2xl font-extrabold">ShramSetu Digital Skill Passport</h3>
                <p className="text-xs text-emerald-100 mt-1">
                  Immutable Credential Hash: 0x9a8f...3d12 • Verified by PMKVY Bangalore
                </p>
              </div>
              <ShieldCheck className="w-12 h-12 text-[#F59E0B]" />
            </div>

            <div className="p-6 grid grid-cols-1 md:grid-cols-3 gap-6 items-center">
              <div className="flex flex-col items-center text-center p-4 bg-slate-50 rounded-2xl border border-slate-200">
                <div className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white shadow-md flex items-center justify-center font-bold text-2xl text-slate-700 mb-3">
                  RK
                </div>
                <h4 className="font-bold text-slate-900 text-lg">Ramesh Kumar</h4>
                <p className="text-xs text-slate-500">Bangalore Urban (Whitefield)</p>
                <div className="mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold">
                  ✓ Verified Master Mason
                </div>
              </div>

              <div className="md:col-span-2 space-y-4">
                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 block">Rating</span>
                    <strong className="text-lg text-slate-800">4.88 ★</strong>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 block">Jobs Done</span>
                    <strong className="text-lg text-slate-800">142 shifts</strong>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <span className="text-xs text-slate-500 block">Experience</span>
                    <strong className="text-lg text-slate-800">12 Years</strong>
                  </div>
                </div>

                <div className="p-4 bg-emerald-50/50 rounded-xl border border-emerald-100">
                  <span className="text-xs font-bold text-[#103F32] uppercase block mb-1">
                    Verified Competencies
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {['Boundary Wall Brickwork', 'Cement Plastering', 'Paver Laying', 'Scaffolding Safety', 'Kannada & Hindi Fluent'].map(
                      (skill) => (
                        <span
                          key={skill}
                          className="px-2 py-0.5 rounded bg-white text-slate-700 text-xs font-medium border border-slate-200"
                        >
                          ✓ {skill}
                        </span>
                      )
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <QrCode className="w-5 h-5 text-slate-800" />
                    Scan QR on worksite for instant verification
                  </div>
                  <button
                    onClick={() => alert('Verification Link: https://shramsetu.in/verify/usr-ramesh-01')}
                    className="px-4 py-2 rounded-xl bg-[#103F32] text-white text-xs font-bold hover:bg-[#0a261f]"
                  >
                    Share Passport Link
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Smart Dispatch Simulator */}
        {activeTab === 'dispatch' && (
          <div className="mt-6 max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-amber-600 uppercase tracking-wider">
                  Real-time Booking Request
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Instant Dispatch Offer (Sequential Cascade)
                </h3>
              </div>
              <div className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-full">
                <Clock className="w-4 h-4 text-amber-600 animate-spin" />
                <span className="font-mono font-bold text-sm text-amber-800">
                  {dispatchTimer}s remaining
                </span>
              </div>
            </div>

            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <h4 className="font-bold text-slate-900">
                    Senior Brick Mason for Boundary Wall
                  </h4>
                  <p className="text-xs text-slate-600">
                    Prestige Boulevard, ECC Road, Whitefield • 1.8 km away
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-400 block">Offered Wage</span>
                  <span className="font-black text-lg text-[#16936A]">
                    ₹950.00
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-500 bg-white p-3 rounded-xl border border-slate-200/80">
                ⚡ <strong>AI Matching Note:</strong> Candidate selected from top 5% available
                masons within 3km. Row-level pessimistic locking active to prevent double-booking.
              </div>
            </div>

            {assignmentState === AssignmentStatus.OFFERED && (
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    setAssignmentState(AssignmentStatus.ACCEPTED);
                    setActiveTab('tracking');
                  }}
                  className="flex-1 py-3 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white font-bold text-sm shadow-md transition"
                >
                  {t.acceptOffer}
                </button>
                <button
                  onClick={() => {
                    setAssignmentState(AssignmentStatus.CANCELLED);
                    alert('Offer declined. Cascading to next candidate in pool.');
                  }}
                  className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm"
                >
                  {t.declineOffer}
                </button>
              </div>
            )}

            {assignmentState === AssignmentStatus.ACCEPTED && (
              <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <CheckCircle className="w-6 h-6 text-[#16936A]" />
                  <div>
                    <h5 className="font-bold text-emerald-950 text-sm">
                      Offer Accepted & Locked!
                    </h5>
                    <p className="text-xs text-emerald-700">
                      Work Agreement SHA-256 Generated. Ready for journey departure.
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setActiveTab('tracking')}
                  className="px-3.5 py-1.5 rounded-lg bg-[#16936A] text-white text-xs font-bold"
                >
                  Track Journey →
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: Live Journey Tracking & Geofence Check-in */}
        {activeTab === 'tracking' && (
          <div className="mt-6 max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold text-[#16936A] uppercase tracking-wider">
                  Assignment-Scoped GPS Telemetry
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Live Worker Radar & Geofence Verification
                </h3>
              </div>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-[#103F32]">
                STATUS: {assignmentState}
              </span>
            </div>

            {/* Radar Visualizer */}
            <div className="bg-slate-900 text-white p-6 rounded-2xl relative overflow-hidden flex flex-col justify-between min-h-[200px]">
              <div className="flex justify-between items-center z-10">
                <div className="flex items-center gap-2">
                  <Navigation className="w-5 h-5 text-[#F59E0B] animate-pulse" />
                  <span className="font-bold text-sm">Worker en-route: Ramesh Kumar</span>
                </div>
                <span className="text-xs font-mono text-emerald-400">
                  GPS Accuracy: 8.2m • WebSocket Active
                </span>
              </div>

              <div className="my-6 z-10">
                <div className="flex justify-between text-xs text-slate-400 mb-1">
                  <span>Indiranagar Dispatch Hub</span>
                  <span className="font-bold text-white">{workerSimDistance}m remaining</span>
                  <span>Whitefield Worksite (75m Geofence)</span>
                </div>
                <div className="w-full bg-slate-800 h-3 rounded-full overflow-hidden">
                  <div
                    className="bg-gradient-to-r from-[#F59E0B] to-[#16936A] h-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, Math.max(5, (1 - workerSimDistance / 1800) * 100))}%`,
                    }}
                  />
                </div>
              </div>

              <div className="flex justify-between items-center z-10 text-xs">
                <span>Estimated Arrival: {Math.max(1, Math.round(workerSimDistance / 150))} mins</span>
                <button
                  onClick={handleSimulateMovement}
                  className="px-3 py-1.5 rounded-lg bg-[#16936A] text-white font-bold hover:bg-[#13805B]"
                >
                  Simulate Movement (-450m)
                </button>
              </div>
            </div>

            {/* Geofence Check-in Panel */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div>
                <h5 className="font-bold text-slate-900 text-sm">
                  {t.checkInGeofence}
                </h5>
                <p className="text-xs text-slate-500">
                  Validates GPS latitude/longitude against 75m perimeter of worksite.
                </p>
              </div>
              <button
                disabled={workerSimDistance > 75 || geofenceCheckedIn}
                onClick={() => {
                  setGeofenceCheckedIn(true);
                  setAssignmentState(AssignmentStatus.CHECKED_IN);
                  alert('Worksite Geofenced Attendance Verified at Lat: 12.9863, Lng: 77.7381!');
                }}
                className={`px-5 py-2.5 rounded-xl font-bold text-xs shadow transition ${
                  workerSimDistance <= 75 && !geofenceCheckedIn
                    ? 'bg-[#103F32] hover:bg-[#0a261f] text-white'
                    : 'bg-slate-200 text-slate-400 cursor-not-allowed'
                }`}
              >
                {geofenceCheckedIn ? '✓ Attendance Punch Confirmed' : 'Punch Attendance'}
              </button>
            </div>
          </div>
        )}

        {/* TAB 5: Emergency SOS & Trust Desk */}
        {activeTab === 'sos' && (
          <div className="mt-6 max-w-2xl mx-auto bg-white rounded-3xl border-2 border-red-300 p-6 shadow-xl space-y-6">
            <div className="flex items-center gap-3 border-b border-red-100 pb-4">
              <div className="w-12 h-12 rounded-2xl bg-red-100 flex items-center justify-center text-red-600">
                <AlertTriangle className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-extrabold text-red-900">
                  {t.emergencySOS}
                </h3>
                <p className="text-xs text-red-700">
                  One-tap safety broadcast for workers & employers in distress
                </p>
              </div>
            </div>

            <div className="text-center py-4 space-y-4">
              <button
                onClick={() => setSosActive(!sosActive)}
                className={`w-36 h-36 rounded-full font-black text-2xl shadow-2xl transition transform active:scale-95 mx-auto flex flex-col items-center justify-center gap-1 border-4 ${
                  sosActive
                    ? 'bg-red-700 text-white border-red-900 animate-pulse'
                    : 'bg-red-600 hover:bg-red-700 text-white border-red-200'
                }`}
              >
                <AlertTriangle className="w-8 h-8" />
                SOS
              </button>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                Pressing this triggers instant high-priority alerts to trusted family contacts, the
                site contractor, and the ShramSetu Rapid Assistance Desk.
              </p>
            </div>

            {sosActive && (
              <div className="p-4 bg-red-50 rounded-2xl border border-red-200 space-y-2">
                <h5 className="font-bold text-red-900 text-sm flex items-center gap-2">
                  <Radio className="w-4 h-4 text-red-600 animate-pulse" />
                  {t.sosTriggered}
                </h5>
                <p className="text-xs text-red-700">
                  {t.sosDescription}
                </p>
                <div className="pt-2 flex gap-2">
                  <a
                    href="tel:112"
                    className="px-4 py-2 rounded-xl bg-red-700 text-white text-xs font-bold flex items-center gap-1.5"
                  >
                    <PhoneCall className="w-3.5 h-3.5" />
                    Call National Emergency (112)
                  </a>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 6: System Telemetry & Health */}
        {activeTab === 'telemetry' && (
          <div className="mt-6 max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-6">
            <div>
              <span className="text-xs font-bold text-[#16936A] uppercase tracking-wider">
                Full-Stack Architecture Observability
              </span>
              <h3 className="text-xl font-extrabold text-slate-900">
                ShramSetu Production Cluster Telemetry
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Core REST & WebSocket Gateway</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  {healthStatus.apiGateway}
                </strong>
                <p className="text-xs text-slate-500 mt-2">NestJS modular monolith with OpenAPI v3 specs</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Spatial PostGIS & Vector DB</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  {healthStatus.postgis}
                </strong>
                <p className="text-xs text-slate-500 mt-2">PostGIS 3.4 geodesic spatial indexes + pgvector</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">AI Semantic Matching Microservice</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  {healthStatus.aiEngine}
                </strong>
                <p className="text-xs text-slate-500 mt-2">Python 3.11 FastAPI with 4-stage hybrid ranking</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Queue & Real-time State Broker</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  {healthStatus.redis}
                </strong>
                <p className="text-xs text-slate-500 mt-2">BullMQ delayed dispatch sweeps & Socket.IO pub/sub</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* 4. Footer & Statutory Safeguards */}
      <footer className="bg-slate-900 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-800 mt-12 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-1 text-center md:text-left">
            <p className="font-bold text-white text-sm">
              ShramSetu AI — श्रमसेतु AI / ಶ್ರಮಸೇತು AI
            </p>
            <p>
              Compliant with Digital Personal Data Protection Act (DPDPA 2023) • Zero Worker Registration Fees.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-semibold">
            <span className="text-emerald-400">e-Shram Portal Linked</span>
            <span>PMSYM Pension Info</span>
            <span>BOCW Welfare Schemes</span>
            <span>Privacy Policy</span>
            <span>Terms of Service</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
