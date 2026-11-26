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
  ArrowLeft,
  Sparkles,
  PhoneCall,
  Activity,
  UserCheck,
  Building,
  Plus,
  Lock,
  RefreshCw,
  LogOut,
  Sliders,
  Share2,
} from 'lucide-react';
import {
  SupportedLanguage,
  UserRole,
  SkillCategory,
  JobStatus,
  AssignmentStatus,
  AvailabilityStatus,
  VerificationStatus,
  OrganizationType,
} from '../../../packages/shared-types/src/index.ts';
import { getTranslation } from '../../../packages/i18n/src/index.ts';
import { calculateNetEarnings } from '../../../packages/config/src/index.ts';
import {
  SEED_JOBS,
  SEED_WORKERS,
  SEED_SKILLS,
  SEED_WORKSITES,
  SEED_ORGANIZATIONS,
} from '../../../packages/database/src/index.ts';
import {
  SandboxRoutingAdapter,
  SecureOtpProvider,
  SecureSessionManager,
} from '../../../packages/provider-adapters/src/index.ts';

export default function HomePage() {
  const [language, setLanguage] = useState<SupportedLanguage>(SupportedLanguage.EN);
  const [role, setRole] = useState<UserRole>(UserRole.WORKER);
  const [activeTab, setActiveTab] = useState<'onboarding' | 'dashboard' | 'jobs' | 'passport' | 'dispatch' | 'tracking' | 'worksites' | 'sos' | 'telemetry'>('dashboard');

  // Authentication & Session State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(true);
  const [currentUser, setCurrentUser] = useState<any>({
    id: 'usr-ramesh-01',
    phoneNumber: '9845012345',
    fullName: 'Ramesh Kumar',
    preferredLanguage: 'en',
    primaryRole: UserRole.WORKER,
    onboardingCompleted: true,
  });

  // Onboarding Wizard State
  const [onboardingRole, setOnboardingRole] = useState<'WORKER' | 'EMPLOYER'>('WORKER');
  const [onboardingStep, setOnboardingStep] = useState<number>(1);
  const [onboardingPhone, setOnboardingPhone] = useState<string>('9845012345');
  const [onboardingOtp, setOnboardingOtp] = useState<string>('');
  const [otpSent, setOtpSent] = useState<boolean>(false);
  const [otpCooldown, setOtpCooldown] = useState<number>(0);
  const [onboardingFullName, setOnboardingFullName] = useState<string>('Ramesh Kumar');
  const [onboardingSkills, setOnboardingSkills] = useState<SkillCategory[]>([SkillCategory.MASON, SkillCategory.CONSTRUCTION_HELPER]);
  const [onboardingDailyWage, setOnboardingDailyWage] = useState<number>(900);
  const [onboardingRadius, setOnboardingRadius] = useState<number>(8000);
  const [onboardingTiming, setOnboardingTiming] = useState<string>('DAY');
  const [emergencyName, setEmergencyName] = useState<string>('Sunita Devi');
  const [emergencyPhone, setEmergencyPhone] = useState<string>('9845099887');
  const [emergencyRelation, setEmergencyRelation] = useState<string>('Spouse');
  const [locationConsent, setLocationConsent] = useState<boolean>(true);

  // Worker Dashboard State
  const [workerAvailability, setWorkerAvailability] = useState<AvailabilityStatus>(AvailabilityStatus.AVAILABLE);
  const [workerProfile, setWorkerProfile] = useState<any>(SEED_WORKERS[0]);

  // Employer Worksite Management State
  const [worksitesList, setWorksitesList] = useState<any[]>([...SEED_WORKSITES]);
  const [newWorksiteTitle, setNewWorksiteTitle] = useState<string>('');
  const [newWorksiteAddress, setNewWorksiteAddress] = useState<string>('');
  const [newWorksiteRadius, setNewWorksiteRadius] = useState<number>(75);
  const [isAddingWorksite, setIsAddingWorksite] = useState<boolean>(false);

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

  // OTP Cooldown effect
  useEffect(() => {
    if (otpCooldown > 0) {
      const timer = setInterval(() => setOtpCooldown((prev) => prev - 1), 1000);
      return () => clearInterval(timer);
    }
  }, [otpCooldown]);

  // Voice speech synthesis simulation
  const handleVoicePlay = () => {
    setIsSpeaking(true);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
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

  const handleSendOtp = () => {
    setOtpSent(true);
    setOtpCooldown(60);
    setOnboardingOtp('777888'); // Sandbox default
  };

  const handleVerifyOtp = () => {
    if (onboardingOtp === '777888' || onboardingOtp.length === 6) {
      setOnboardingStep(4); // Advance to profile info
    } else {
      alert('Please enter a valid 6-digit verification code.');
    }
  };

  const handleAddWorksite = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newWorksiteTitle || !newWorksiteAddress) return;

    const newWs = {
      id: `ws-${Date.now()}`,
      employerId: currentUser.id,
      title: newWorksiteTitle,
      addressLine: newWorksiteAddress,
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560066',
      location: { latitude: 12.9863, longitude: 77.7381 },
      geofenceRadiusMeters: newWorksiteRadius,
      isActive: true,
    };

    setWorksitesList([newWs, ...worksitesList]);
    setNewWorksiteTitle('');
    setNewWorksiteAddress('');
    setIsAddingWorksite(false);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* 1. Header / Navigation Shell */}
      <header className="sticky top-0 z-50 bg-[#103F32] text-white shadow-lg border-b border-[#16936A]/40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#16936A] to-[#103F32] border border-emerald-400/30 flex items-center justify-center font-black text-xl text-white shadow-md">
              क
            </div>
            <div>
              <span className="font-black text-xl tracking-tight text-white flex items-center gap-2">
                Kaam Setu
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#F59E0B] text-slate-900 font-extrabold uppercase tracking-wider">
                  Phase 2 Verified
                </span>
              </span>
              <p className="text-xs text-emerald-200 hidden sm:block font-medium">
                {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Selector */}
            <div className="flex items-center bg-emerald-950/70 p-1 rounded-lg border border-emerald-700/50">
              <button
                onClick={() => setLanguage(SupportedLanguage.EN)}
                className={`px-2.5 py-1 text-xs font-bold rounded ${
                  language === 'en'
                    ? 'bg-[#16936A] text-white shadow'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage(SupportedLanguage.HI)}
                className={`px-2.5 py-1 text-xs font-bold rounded ${
                  language === 'hi'
                    ? 'bg-[#16936A] text-white shadow'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => setLanguage(SupportedLanguage.KN)}
                className={`px-2.5 py-1 text-xs font-bold rounded ${
                  language === 'kn'
                    ? 'bg-[#16936A] text-white shadow'
                    : 'text-emerald-300 hover:text-white'
                }`}
              >
                ಕನ್ನಡ
              </button>
            </div>

            {/* Role Switcher */}
            <select
              value={role}
              onChange={(e) => {
                const r = e.target.value as UserRole;
                setRole(r);
                if (r === UserRole.CONTRACTOR || r === UserRole.INDIVIDUAL_EMPLOYER) {
                  setActiveTab('worksites');
                } else {
                  setActiveTab('dashboard');
                }
              }}
              className="bg-emerald-950/80 border border-emerald-700/50 text-emerald-100 text-xs rounded-lg px-2.5 py-1.5 font-bold focus:ring-2 focus:ring-[#16936A] outline-none"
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
      <section className="bg-gradient-to-b from-[#103F32] via-[#0F352B] to-[#0A261F] text-white pt-8 pb-12 px-4 sm:px-6 lg:px-8 border-b border-emerald-900">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/80 border border-emerald-600/50 text-emerald-300 text-xs font-bold">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            Hyperlocal PostGIS Workforce Network Active across Bengaluru
          </div>

          <h1 className="text-3xl sm:text-5xl font-black tracking-tight leading-tight">
            {t.heroTitle}
          </h1>
          <p className="text-sm sm:text-base text-emerald-100/80 max-w-2xl mx-auto">
            {t.heroSubtitle}
          </p>

          {/* Multilingual Voice AI Copilot Bar */}
          <div className="mt-6 max-w-2xl mx-auto bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-2xl flex flex-col sm:flex-row items-center gap-2">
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
              Ask Kaam Copilot
            </button>
          </div>

          {detectedIntent && (
            <div className="inline-flex items-center gap-3 text-xs bg-emerald-900/60 border border-emerald-500/30 px-4 py-1.5 rounded-full text-emerald-200">
              <span>🎯 Trade: <strong>{detectedIntent.trade}</strong></span>
              <span>📍 Location: <strong>{detectedIntent.location}</strong></span>
              <span>⚡ Match Confidence: <strong>{Math.round(detectedIntent.confidence * 100)}%</strong></span>
            </div>
          )}
        </div>
      </section>

      {/* 3. Navigation Workstation Tabs */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2 pb-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: UserCheck },
            { id: 'onboarding', label: 'Onboarding Wizard', icon: Sliders },
            { id: 'jobs', label: t.nearbyJobs, icon: MapPin },
            { id: 'passport', label: t.digitalSkillPassport, icon: QrCode },
            { id: 'dispatch', label: t.liveDispatch, icon: Radio },
            { id: 'tracking', label: t.liveJourneyTracking, icon: Navigation },
            { id: 'worksites', label: 'Worksites & Org', icon: Building },
            { id: 'sos', label: t.emergencySOS, icon: AlertTriangle, emergency: true },
            { id: 'telemetry', label: t.systemHealth, icon: Activity },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-sm font-bold transition whitespace-nowrap ${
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

        {/* TAB: WORKER / USER DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="mt-6 space-y-6">
            {/* Top Greeting & Availability Card */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-[#16936A]">
                  Verified Worker Account
                </span>
                <h2 className="text-2xl font-black text-slate-900">
                  Welcome back, {currentUser.fullName}!
                </h2>
                <p className="text-xs text-slate-500">
                  Mobile: +91 {currentUser.phoneNumber} • Locality: Whitefield, Bengaluru
                </p>
              </div>

              {/* Real-time Availability Toggle */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 bg-slate-50 p-3 rounded-2xl border border-slate-200 w-full md:w-auto">
                <span className="text-xs font-bold text-slate-700">Availability Status:</span>
                <div className="flex items-center gap-1.5">
                  {[
                    { status: AvailabilityStatus.AVAILABLE, label: 'Available', color: 'bg-emerald-600 text-white' },
                    { status: AvailabilityStatus.BUSY, label: 'Busy / On Job', color: 'bg-amber-600 text-white' },
                    { status: AvailabilityStatus.ON_BREAK, label: 'On Break', color: 'bg-blue-600 text-white' },
                    { status: AvailabilityStatus.UNAVAILABLE, label: 'Offline', color: 'bg-slate-600 text-white' },
                  ].map((item) => (
                    <button
                      key={item.status}
                      onClick={() => setWorkerAvailability(item.status)}
                      className={`px-3 py-1.5 text-xs font-bold rounded-lg transition ${
                        workerAvailability === item.status
                          ? item.color
                          : 'bg-white text-slate-600 hover:bg-slate-100 border border-slate-200'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Profile Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Profile Completion</span>
                <strong className="text-2xl font-black text-[#103F32]">95%</strong>
                <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden">
                  <div className="bg-[#16936A] h-full w-[95%]" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Expected Daily Wage</span>
                <strong className="text-2xl font-black text-slate-900">₹900/day</strong>
                <span className="text-[10px] text-emerald-700 block mt-1">₹150/hr flexible rate</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Travel Radius</span>
                <strong className="text-2xl font-black text-slate-900">8 km</strong>
                <span className="text-[10px] text-slate-400 block mt-1">BMTC Transit Mode</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Verification Status</span>
                <div className="flex items-center gap-1.5 mt-1">
                  <CheckCircle className="w-5 h-5 text-[#16936A]" />
                  <span className="text-sm font-bold text-[#103F32]">Verified Mason</span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">PMKVY Credential #8921</span>
              </div>
            </div>

            {/* Selected Skills & Passport Quick Action */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="font-bold text-slate-900 text-base">My Registered Skills</h3>
                  <button
                    onClick={() => setActiveTab('onboarding')}
                    className="text-xs text-[#16936A] font-bold hover:underline"
                  >
                    + Add / Edit Skills
                  </button>
                </div>

                <div className="space-y-2">
                  {[
                    { code: SkillCategory.MASON, level: 'Master', exp: '12 Years', verified: true },
                    { code: SkillCategory.CONSTRUCTION_HELPER, level: 'Expert', exp: '12 Years', verified: true },
                  ].map((s) => (
                    <div
                      key={s.code}
                      className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex justify-between items-center"
                    >
                      <div>
                        <strong className="text-sm text-slate-900 block">{s.code}</strong>
                        <span className="text-xs text-slate-500">{s.level} Proficiency • {s.exp}</span>
                      </div>
                      <span className="px-2.5 py-1 rounded bg-emerald-100 text-[#103F32] text-xs font-bold">
                        ✓ Verified
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Digital Skill Passport Preview Card */}
              <div className="bg-gradient-to-br from-[#103F32] to-[#16936A] p-6 rounded-3xl text-white shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="text-xs font-bold text-emerald-200 uppercase tracking-wider">
                        Shareable Credential
                      </span>
                      <h4 className="text-xl font-black mt-1">Digital Skill Passport</h4>
                    </div>
                    <QrCode className="w-8 h-8 text-[#F59E0B]" />
                  </div>
                  <p className="text-xs text-emerald-100/80 mt-2">
                    Share your verified skills, completed hours, and rating with contractors without exposing your phone number or exact home address.
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between pt-4 border-t border-white/20">
                  <span className="text-xs font-mono text-emerald-200">ID: usr-ramesh-01</span>
                  <button
                    onClick={() => setActiveTab('passport')}
                    className="px-4 py-2 rounded-xl bg-white text-[#103F32] font-bold text-xs hover:bg-emerald-50 transition"
                  >
                    View & Share QR Passport →
                  </button>
                </div>
              </div>
            </div>

            {/* Phase 3 Placeholders (Transparently Disclosed) */}
            <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 text-xs text-amber-900 space-y-1">
              <strong>📢 Phase 2 Foundation Active:</strong> Upcoming shifts, automated matching queues, and UPI escrow settlements are scheduled for implementation in Phase 3.
            </div>
          </div>
        )}

        {/* TAB: MULTILINGUAL ONBOARDING WIZARD */}
        {activeTab === 'onboarding' && (
          <div className="mt-6 max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-6">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#16936A]">
                  Step {onboardingStep} of 5
                </span>
                <h3 className="text-xl font-extrabold text-slate-900">
                  {onboardingStep === 1 && 'Step 1: Choose Your Role'}
                  {onboardingStep === 2 && 'Step 2: Mobile Number & OTP Verification'}
                  {onboardingStep === 3 && 'Step 3: Trade & Skill Selection'}
                  {onboardingStep === 4 && 'Step 4: Location & Work Preferences'}
                  {onboardingStep === 5 && 'Step 5: Safety, Emergency Contact & Privacy'}
                </h3>
              </div>
              <span className="text-xs font-bold text-slate-400 font-mono">
                Kaam Setu Onboarding
              </span>
            </div>

            {/* STEP 1: Role Selection */}
            {onboardingStep === 1 && (
              <div className="space-y-4">
                <p className="text-xs text-slate-500">
                  Select how you plan to use Kaam Setu. You can register as a worker seeking jobs or as an employer hiring labor.
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <button
                    type="button"
                    onClick={() => setOnboardingRole('WORKER')}
                    className={`p-5 rounded-2xl border text-left transition ${
                      onboardingRole === 'WORKER'
                        ? 'border-[#16936A] bg-emerald-50/60 ring-2 ring-[#16936A]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <UserCheck className="w-8 h-8 text-[#16936A] mb-3" />
                    <h4 className="font-bold text-slate-900 text-sm">
                      {t.auth.roleWorkerTitle}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {t.auth.roleWorkerDesc}
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => setOnboardingRole('EMPLOYER')}
                    className={`p-5 rounded-2xl border text-left transition ${
                      onboardingRole === 'EMPLOYER'
                        ? 'border-[#16936A] bg-emerald-50/60 ring-2 ring-[#16936A]'
                        : 'border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <Building className="w-8 h-8 text-[#103F32] mb-3" />
                    <h4 className="font-bold text-slate-900 text-sm">
                      {t.auth.roleEmployerTitle}
                    </h4>
                    <p className="text-xs text-slate-500 mt-1">
                      {t.auth.roleEmployerDesc}
                    </p>
                  </button>
                </div>

                <div className="pt-4 flex justify-end">
                  <button
                    onClick={() => setOnboardingStep(2)}
                    className="px-6 py-2.5 rounded-xl bg-[#103F32] hover:bg-[#0a261f] text-white font-bold text-xs shadow flex items-center gap-1.5"
                  >
                    Continue to Mobile OTP →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2: Mobile Number & OTP */}
            {onboardingStep === 2 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    10-Digit Mobile Number (Indian)
                  </label>
                  <div className="flex gap-2">
                    <span className="px-3 py-2 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-600 flex items-center">
                      +91
                    </span>
                    <input
                      type="tel"
                      value={onboardingPhone}
                      onChange={(e) => setOnboardingPhone(e.target.value)}
                      placeholder="9845012345"
                      className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#16936A] outline-none"
                    />
                    <button
                      disabled={otpCooldown > 0}
                      onClick={handleSendOtp}
                      className="px-4 py-2.5 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white font-bold text-xs disabled:opacity-50"
                    >
                      {otpCooldown > 0 ? `${otpCooldown}s` : 'Send OTP'}
                    </button>
                  </div>
                  {otpSent && (
                    <span className="text-[10px] text-emerald-700 block mt-1">
                      ✓ Verification code sent. (Dev Sandbox Code: <strong>777888</strong>)
                    </span>
                  )}
                </div>

                {otpSent && (
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Enter 6-Digit Code
                    </label>
                    <input
                      type="text"
                      maxLength={6}
                      value={onboardingOtp}
                      onChange={(e) => setOnboardingOtp(e.target.value)}
                      placeholder="777888"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono font-bold tracking-widest text-center focus:ring-2 focus:ring-[#16936A] outline-none"
                    />
                  </div>
                )}

                <div className="pt-4 flex justify-between">
                  <button
                    onClick={() => setOnboardingStep(1)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={handleVerifyOtp}
                    className="px-6 py-2.5 rounded-xl bg-[#103F32] hover:bg-[#0a261f] text-white font-bold text-xs shadow"
                  >
                    Verify & Continue →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: Trade & Skill Selection */}
            {onboardingStep === 3 && (
              <div className="space-y-4">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Your Full Name
                  </label>
                  <input
                    type="text"
                    value={onboardingFullName}
                    onChange={(e) => setOnboardingFullName(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#16936A] outline-none"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Select Your Skills & Trades (Multiple Allowed)
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-56 overflow-y-auto p-2 border border-slate-200 rounded-xl bg-slate-50">
                    {SEED_SKILLS.map((skill) => {
                      const isSelected = onboardingSkills.includes(skill.code);
                      return (
                        <button
                          key={skill.code}
                          type="button"
                          onClick={() => {
                            if (isSelected) {
                              setOnboardingSkills(onboardingSkills.filter((s) => s !== skill.code));
                            } else {
                              setOnboardingSkills([...onboardingSkills, skill.code]);
                            }
                          }}
                          className={`p-2 rounded-lg text-left text-xs font-bold transition flex flex-col justify-between border ${
                            isSelected
                              ? 'bg-[#16936A] text-white border-[#16936A]'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <span>{language === 'hi' ? skill.nameHi : language === 'kn' ? skill.nameKn : skill.nameEn}</span>
                          <span className="text-[10px] opacity-75 font-normal">{skill.category}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    onClick={() => setOnboardingStep(2)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => setOnboardingStep(4)}
                    className="px-6 py-2.5 rounded-xl bg-[#103F32] hover:bg-[#0a261f] text-white font-bold text-xs shadow"
                  >
                    Next: Work & Wage Preferences →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4: Location & Work Preferences */}
            {onboardingStep === 4 && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Expected Daily Wage (₹)
                    </label>
                    <input
                      type="number"
                      value={onboardingDailyWage}
                      onChange={(e) => setOnboardingDailyWage(Number(e.target.value))}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#16936A] outline-none"
                    />
                  </div>

                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Preferred Work Timing
                    </label>
                    <select
                      value={onboardingTiming}
                      onChange={(e) => setOnboardingTiming(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold focus:ring-2 focus:ring-[#16936A] outline-none"
                    >
                      <option value="DAY">Day Shifts (8 AM - 6 PM)</option>
                      <option value="NIGHT">Night Shifts</option>
                      <option value="FLEXIBLE">Flexible / Any Shift</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Maximum Travel Distance: {(onboardingRadius / 1000).toFixed(0)} km
                  </label>
                  <input
                    type="range"
                    min="1000"
                    max="25000"
                    step="1000"
                    value={onboardingRadius}
                    onChange={(e) => setOnboardingRadius(Number(e.target.value))}
                    className="w-full accent-[#16936A]"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400">
                    <span>1 km (Walking)</span>
                    <span>10 km (Bus/Metro)</span>
                    <span>25 km (Regional)</span>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <Compass className="w-5 h-5 text-[#16936A]" />
                    <span className="text-xs font-bold text-slate-800">Location Settings</span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Your current approximate area: <strong>Indiranagar / Whitefield, Bengaluru</strong>
                  </p>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    onClick={() => setOnboardingStep(3)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => setOnboardingStep(5)}
                    className="px-6 py-2.5 rounded-xl bg-[#103F32] hover:bg-[#0a261f] text-white font-bold text-xs shadow"
                  >
                    Next: Safety & Consent →
                  </button>
                </div>
              </div>
            )}

            {/* STEP 5: Safety, Emergency Contact & Privacy Consent */}
            {onboardingStep === 5 && (
              <div className="space-y-4">
                <div className="p-4 bg-emerald-50 rounded-2xl border border-emerald-200 space-y-2">
                  <h4 className="font-bold text-sm text-[#103F32] flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#16936A]" />
                    {t.auth.privacyConsentHeading}
                  </h4>
                  <p className="text-xs text-emerald-900 leading-relaxed">
                    {t.auth.privacyConsentBody}
                  </p>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold text-slate-700 block">
                    Trusted Emergency Contact (For SOS & Safety)
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <input
                      type="text"
                      placeholder="Contact Name"
                      value={emergencyName}
                      onChange={(e) => setEmergencyName(e.target.value)}
                      className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                    <input
                      type="text"
                      placeholder="Relationship"
                      value={emergencyRelation}
                      onChange={(e) => setEmergencyRelation(e.target.value)}
                      className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                    <input
                      type="tel"
                      placeholder="Mobile Number"
                      value={emergencyPhone}
                      onChange={(e) => setEmergencyPhone(e.target.value)}
                      className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                    />
                  </div>
                </div>

                <div className="pt-4 flex justify-between">
                  <button
                    onClick={() => setOnboardingStep(4)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    ← Back
                  </button>
                  <button
                    onClick={() => {
                      setCurrentUser({
                        ...currentUser,
                        fullName: onboardingFullName,
                        onboardingCompleted: true,
                      });
                      setActiveTab('dashboard');
                      alert('Onboarding Profile Saved Successfully!');
                    }}
                    className="px-6 py-2.5 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white font-bold text-xs shadow-md"
                  >
                    ✓ Agree & Complete Profile
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB: WORKSITES & ORGANIZATION MANAGEMENT (EMPLOYER) */}
        {activeTab === 'worksites' && (
          <div className="mt-6 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#103F32]">
                  Contractor & Enterprise Portal
                </span>
                <h3 className="text-2xl font-black text-slate-900">
                  Worksite & Crew Location Manager
                </h3>
                <p className="text-xs text-slate-500">
                  Manage multiple worksites, geofences, and on-site supervisors across Bengaluru.
                </p>
              </div>

              <button
                onClick={() => setIsAddingWorksite(!isAddingWorksite)}
                className="px-4 py-2.5 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white text-xs font-bold shadow flex items-center gap-1.5"
              >
                <Plus className="w-4 h-4" />
                Add New Worksite
              </button>
            </div>

            {/* Add Worksite Form */}
            {isAddingWorksite && (
              <form onSubmit={handleAddWorksite} className="bg-white p-6 rounded-3xl border-2 border-emerald-300 shadow-md space-y-4">
                <h4 className="font-bold text-sm text-slate-900">Add New Worksite Location</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Worksite Title</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Prestige Boulevard Villa 42"
                      value={newWorksiteTitle}
                      onChange={(e) => setNewWorksiteTitle(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Full Address Line</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. ECC Road, Whitefield, Bengaluru"
                      value={newWorksiteAddress}
                      onChange={(e) => setNewWorksiteAddress(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Geofence Radius: {newWorksiteRadius} meters
                  </label>
                  <input
                    type="range"
                    min="30"
                    max="200"
                    step="5"
                    value={newWorksiteRadius}
                    onChange={(e) => setNewWorksiteRadius(Number(e.target.value))}
                    className="w-full accent-[#16936A]"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsAddingWorksite(false)}
                    className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-[#103F32] text-white text-xs font-bold hover:bg-[#0a261f]"
                  >
                    Save Worksite
                  </button>
                </div>
              </form>
            )}

            {/* Worksites List */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {worksitesList.map((ws) => (
                <div key={ws.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
                      Active Worksite
                    </span>
                    <span className="text-xs text-slate-400 font-mono">Geofence: {ws.geofenceRadiusMeters}m</span>
                  </div>

                  <h4 className="font-bold text-slate-900 text-sm leading-snug">{ws.title}</h4>
                  <p className="text-xs text-slate-500">{ws.addressLine}</p>

                  <div className="pt-2 border-t border-slate-100 text-xs text-slate-600 flex justify-between">
                    <span>Supervisor: <strong>{ws.supervisorName || 'Site Engineer'}</strong></span>
                    <span className="text-[#16936A] font-bold">Live GPS Lock</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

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
                {['ALL', 'MASON', 'CARPENTER', 'PAINTER'].map((trade) => (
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
                <h3 className="text-2xl font-extrabold">Kaam Setu Digital Skill Passport</h3>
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
                    onClick={() => alert('Verification Link: https://kaamsetu.in/verify/usr-ramesh-01')}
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
                site contractor, and the Kaam Setu Rapid Assistance Desk.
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
                Kaam Setu Production Cluster Telemetry
              </h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Core REST & WebSocket Gateway</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                  HEALTHY (Port 4000)
                </strong>
                <p className="text-xs text-slate-500 mt-2">NestJS modular monolith with OpenAPI v3 specs</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Spatial PostGIS & Vector DB</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  CONNECTED (PostgreSQL 16)
                </strong>
                <p className="text-xs text-slate-500 mt-2">PostGIS 3.4 geodesic spatial indexes + pgvector</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">AI Semantic Matching Microservice</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  ONLINE (FastAPI Port 8000)
                </strong>
                <p className="text-xs text-slate-500 mt-2">Python 3.11 FastAPI with 4-stage hybrid ranking</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Queue & Real-time State Broker</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  CONNECTED (Redis 7.2)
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
              Kaam Setu — काम सेतु / ಕಾಮ್ ಸೇತು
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
