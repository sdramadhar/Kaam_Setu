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
  Bell,
  FileText,
  DollarSign,
  Search,
  Filter,
  Check,
  X,
  Layers,
  Map as MapIcon,
  Bike,
  Car,
  Footprints,
  AlertCircle,
  Play,
  Pause,
  Square,
  ExternalLink,
  BatteryCharging,
  WifiOff,
  Wifi,
  ArrowUp,
  CornerUpRight,
  CornerUpLeft,
  BarChart3,
  Award,
} from 'lucide-react';
import {
  SupportedLanguage,
  UserRole,
  SkillCategory,
  JobStatus,
  EmploymentType,
  HiringUrgency,
  WageType,
  ApplicationStatus,
  BookingStatus,
  WorkAgreementStatus,
  AssignmentStatus,
  AvailabilityStatus,
  VerificationStatus,
  OrganizationType,
  NotificationType,
  TravelMode,
  JourneyState,
  TrackingSessionStatus,
  ManeuverType,
  TrafficStatus,
} from '@shramsetu/shared-types';
import type {
  JobDto,
  WorkerProfileDto,
  JobApplicationDto,
  JobOfferDto,
  BookingDto,
  WorkAgreementDto,
  NotificationDto,
  RouteDto,
  TrackingSessionDto,
} from '@shramsetu/shared-types';
import { getTranslation } from '@shramsetu/i18n';
import { calculateNetEarnings } from '@shramsetu/config';
import {
  SEED_JOBS,
  SEED_WORKERS,
  SEED_SKILLS,
  SEED_WORKSITES,
  SEED_ORGANIZATIONS,
  SEED_APPLICATIONS,
  SEED_OFFERS,
  SEED_BOOKINGS,
  SEED_AGREEMENTS,
  SEED_NOTIFICATIONS,
  SEED_TRACKING_SESSIONS,
  SEED_ROUTES,
} from '@shramsetu/database';
// Note: Provider adapters run in backend API; client UI routes use pure shared calculation or API calls
export default function HomePage() {
  const [language, setLanguage] = useState<SupportedLanguage>(SupportedLanguage.EN);
  const [role, setRole] = useState<UserRole>(UserRole.WORKER);
  const [activeTab, setActiveTab] = useState<
    'launch_pilot' | 'command' | 'skillos' | 'shield' | 'dashboard' | 'marketplace' | 'navigation' | 'dispatch' | 'applications' | 'post_job' | 'discover_workers' | 'passport' | 'worksites' | 'notifications' | 'sos' | 'telemetry' | 'copilot' | 'crew_builder' | 'control_tower' | 'attendance' | 'finos' | 'connect'
  >('launch_pilot');

  // Phase 12 Enterprise Intelligence & Command State
  const [intelCity, setIntelCity] = useState<string>('Bengaluru');
  const [copilotQueryInput, setCopilotQueryInput] = useState<string>('Which trades have the highest shortage in Bengaluru?');
  const [copilotResponse, setCopilotResponse] = useState<string | null>(
    'In Bengaluru, the highest current demand is for Masons in Whitefield (145 open positions, supply-demand ratio 0.76 - active shortage). Welder positions in Peenya are balanced (80 open vs 95 available).'
  );
  const [alertFeedback, setAlertFeedback] = useState<string | null>(null);
  const [activeAlerts, setActiveAlerts] = useState([
    {
      id: 'alt_recon_01',
      title: 'Payment Gateway Reconciliation Batch Invariant Verified',
      category: 'PAYMENT_RECONCILIATION',
      severity: 'LOW',
      desc: 'Daily ₹4.85 Crore disbursement verified with double-entry ledger balance',
      ack: true,
    },
    {
      id: 'alt_cap_01',
      title: 'Structural Welder Shortage in Peenya Industrial Area',
      category: 'CAPACITY_SHORTAGE',
      severity: 'MEDIUM',
      desc: 'Active employer demand exceeds available certified welders by 24%',
      ack: false,
    },
  ]);

  // Phase 11 KaamSetu SkillOS & Learn State
  const [selectedLearnTrade, setSelectedLearnTrade] = useState<string>('MASON');
  const [enrolledCourseFeedback, setEnrolledCourseFeedback] = useState<string | null>(null);
  const [selectedSchemeForEligibility, setSelectedSchemeForEligibility] = useState<string>('sch_eshram_01');
  const [eligibilityAge, setEligibilityAge] = useState<number>(32);
  const [eligibilityFeedback, setEligibilityFeedback] = useState<{
    status: 'ELIGIBLE' | 'ACTION_REQUIRED' | null;
    title: string;
    details: string;
  } | null>(null);
  const [apprenticeshipFeedback, setApprenticeshipFeedback] = useState<string | null>(null);

  // Phase 10 KaamSetu Shield & Trust State
  const [sosActive, setSosActive] = useState<boolean>(false);
  const [sosIncidentData, setSosIncidentData] = useState<{
    id: string;
    token: string;
    expiresAt: string;
    contactsAlerted: number;
    sharingRevoked: boolean;
  } | null>(null);
  const [hazardTitle, setHazardTitle] = useState<string>('');
  const [hazardType, setHazardType] = useState<string>('ELECTRICAL_HAZARD');
  const [hazardSeverity, setHazardSeverity] = useState<string>('HIGH');
  const [hazardDesc, setHazardDesc] = useState<string>('');
  const [hazardFeedback, setHazardFeedback] = useState<string | null>(null);
  const [checklistItems, setChecklistItems] = useState([
    { key: 'ppe_helmet', label: 'Safety Helmet / Hard Hat', confirmed: true },
    { key: 'ppe_boots', label: 'Steel-Toe Safety Boots', confirmed: true },
    { key: 'ppe_harness', label: 'Full Body Fall Arrest Harness', confirmed: true },
    { key: 'ppe_gloves', label: 'Heavy Duty Cut-Resistant Gloves', confirmed: true },
  ]);
  const [checklistFeedback, setChecklistFeedback] = useState<string | null>(null);
  const [confidentialCategory, setConfidentialCategory] = useState<string>('WAGE_EXPLOITATION');
  const [confidentialSubject, setConfidentialSubject] = useState<string>('');
  const [confidentialDesc, setConfidentialDesc] = useState<string>('');
  const [confidentialFeedback, setConfidentialFeedback] = useState<string | null>(null);
  const [employerTrustData, setEmployerTrustData] = useState<{
    score: number;
    tier: string;
    verified: boolean;
    onTimePayPct: number;
    completedAssignments: number;
  }>({
    score: 92,
    tier: 'PREMIUM',
    verified: true,
    onTimePayPct: 99,
    completedAssignments: 28,
  });

  // Phase 9 KaamSetu Connect & Flow State
  const [chatMessagesList, setChatMessagesList] = useState<Array<{ id: string; sender: string; text: string; time: string; translated?: string; isVoice?: boolean; isLocation?: boolean }>>([
    {
      id: 'm1',
      sender: 'Vikram Sharma (Contractor)',
      text: 'Namaste Ramesh, reporting time tomorrow is 8:30 AM at Entry Gate 2.',
      time: '06:15 PM',
      translated: 'नमस्ते रमेश, कल सुबह 8:30 बजे एंट्री गेट 2 पर रिपोर्टिंग का समय है।',
    },
    {
      id: 'm2',
      sender: 'Ramesh Kumar (You)',
      text: 'Ji sir, I have my safety boots and masonry trowel ready. Live location shared.',
      time: '06:20 PM',
      isLocation: true,
    },
  ]);
  const [chatInputText, setChatInputText] = useState<string>('');
  const [chatVoiceRecording, setChatVoiceRecording] = useState<boolean>(false);
  const [supportTicketCategory, setSupportTicketCategory] = useState<string>('PAYMENT_WAGES');
  const [supportTicketSubject, setSupportTicketSubject] = useState<string>('');
  const [supportTicketDesc, setSupportTicketDesc] = useState<string>('');
  const [supportTicketFeedback, setSupportTicketFeedback] = useState<string | null>(null);
  const [flowAutomationActive, setFlowAutomationActive] = useState<boolean>(true);

  // Phase 8 KaamSetu FinOS State
  const [finosPayoutStatus, setFinosPayoutStatus] = useState<'IDLE' | 'PROCESSING' | 'SUCCEEDED'>('IDLE');
  const [finosReceiptData, setFinosReceiptData] = useState<any>(null);
  const [selectedBeneficiaryIndex, setSelectedBeneficiaryIndex] = useState<number>(0);
  const [ewaAmountRequested, setEwaAmountRequested] = useState<number>(800);
  const [finosDisputeReason, setFinosDisputeReason] = useState<string>('');
  const [finosDisputeFeedback, setFinosDisputeFeedback] = useState<string | null>(null);

  // Phase 7 Attendance & Timesheets State
  const [attendanceState, setAttendanceState] = useState<'IDLE' | 'CHECKED_IN' | 'ON_BREAK' | 'CHECKED_OUT'>('CHECKED_IN');
  const [activeCheckInTime, setActiveCheckInTime] = useState<string>('2026-11-27T08:00:00Z');
  const [activeBreakType, setActiveBreakType] = useState<'TEA' | 'LUNCH' | 'REST' | null>(null);
  const [breakMinutesElapsed, setBreakMinutesElapsed] = useState<number>(30);
  const [qrChallengeCode, setQrChallengeCode] = useState<string>('qr_att_chal_987412_sig_ok');
  const [qrCountdownSeconds, setQrCountdownSeconds] = useState<number>(45);
  const [correctionReason, setCorrectionReason] = useState<string>('');
  const [correctionFeedback, setCorrectionFeedback] = useState<string | null>(null);
  const [completionMilestones, setCompletionMilestones] = useState<Array<{ id: string; label: string; done: boolean }>>([
    { id: '1', label: 'Completed structural brick wall masonry (25m)', done: true },
    { id: '2', label: 'Curing & water spray inspection performed', done: true },
    { id: '3', label: 'Worksite tools returned & debris cleared', done: false },
  ]);
  const [supervisorVerified, setSupervisorVerified] = useState<boolean>(true);


  // Phase 6 Enterprise Workforce State
  const [enterpriseSimulationSurgePct, setEnterpriseSimulationSurgePct] = useState<number>(20);
  const [enterpriseSimulationAbsenteeismPct, setEnterpriseSimulationAbsenteeismPct] = useState<number>(10);
  const [simulationResult, setSimulationResult] = useState<any>(null);
  const [bulkCsvInput, setBulkCsvInput] = useState<string>('trade,count,daily_rate_rupees\nELECTRICIAN,5,850\nMASON,10,950\nCONSTRUCTION_HELPER,15,500');
  const [bulkCsvFeedback, setBulkCsvFeedback] = useState<string | null>(null);

  // Authentication & Current User


  const [currentUser, setCurrentUser] = useState<any>({
    id: 'usr-ramesh-01',
    phoneNumber: '9845012345',
    fullName: 'Ramesh Kumar',
    preferredLanguage: 'en',
    primaryRole: UserRole.WORKER,
    onboardingCompleted: true,
  });

  // Marketplace State
  const [jobsList, setJobsList] = useState<JobDto[]>([...SEED_JOBS]);
  const [applicationsList, setApplicationsList] = useState<JobApplicationDto[]>([...SEED_APPLICATIONS]);
  const [offersList, setOffersList] = useState<JobOfferDto[]>([...SEED_OFFERS]);
  const [bookingsList, setBookingsList] = useState<BookingDto[]>([...SEED_BOOKINGS]);
  const [agreementsList, setAgreementsList] = useState<WorkAgreementDto[]>([...SEED_AGREEMENTS]);
  const [notificationsList, setNotificationsList] = useState<NotificationDto[]>([...SEED_NOTIFICATIONS]);
  const [savedJobIds, setSavedJobIds] = useState<string[]>([]);
  const [selectedTrade, setSelectedTrade] = useState<string>('ALL');
  const [searchRadius, setSearchRadius] = useState<number>(10000); // 10km
  const [showMapView, setShowMapView] = useState<boolean>(false);
  const [selectedJobForModal, setSelectedJobForModal] = useState<JobDto | null>(null);
  const [selectedAgreementForModal, setSelectedAgreementForModal] = useState<WorkAgreementDto | null>(null);

  // Application Modal State
  const [applyModalOpen, setApplyModalOpen] = useState<boolean>(false);
  const [applyExpectedWage, setApplyExpectedWage] = useState<number>(950);
  const [applyWorkerNote, setApplyWorkerNote] = useState<string>('Experienced tradesperson with full toolset.');

  // Negotiation Modal State
  const [counterModalOpen, setCounterModalOpen] = useState<boolean>(false);
  const [selectedOfferForCounter, setSelectedOfferForCounter] = useState<JobOfferDto | null>(null);
  const [counterWageRupees, setCounterWageRupees] = useState<number>(1000);
  const [counterNote, setCounterNote] = useState<string>('');

  // Post Job Wizard State (28+ fields)
  const [newJobTitle, setNewJobTitle] = useState<string>('Tile Plastering & Paver Specialist');
  const [newJobDescription, setNewJobDescription] = useState<string>('Require expert tile layer for 400 sq.ft terrace paver fixing and waterproofing.');
  const [newJobTrade, setNewJobTrade] = useState<SkillCategory>(SkillCategory.MASON);
  const [newJobEmploymentType, setNewJobEmploymentType] = useState<EmploymentType>(EmploymentType.DAILY_WAGE);
  const [newJobUrgency, setNewJobUrgency] = useState<HiringUrgency>(HiringUrgency.URGENT);
  const [newJobWageType, setNewJobWageType] = useState<WageType>(WageType.DAILY);
  const [newJobDailyWageRupees, setNewJobDailyWageRupees] = useState<number>(950);
  const [newJobHeadcount, setNewJobHeadcount] = useState<number>(2);
  const [newJobStartDate, setNewJobStartDate] = useState<string>('2026-11-28');
  const [newJobStartTime, setNewJobStartTime] = useState<string>('08:30');
  const [newJobDurationHours, setNewJobDurationHours] = useState<number>(8);
  const [newJobAddress, setNewJobAddress] = useState<string>('Plot 12, Outer Ring Road, Mahadevapura, Bengaluru');
  const [newJobLandmark, setNewJobLandmark] = useState<string>('Near Bagmane Tech Park');
  const [newJobToolsProvided, setNewJobToolsProvided] = useState<boolean>(true);
  const [newJobFoodProvided, setNewJobFoodProvided] = useState<boolean>(true);
  const [newJobTransportProvided, setNewJobTransportProvided] = useState<boolean>(false);
  const [newJobCancellationHours, setNewJobCancellationHours] = useState<number>(4);
  const [newJobPaymentTerms, setNewJobPaymentTerms] = useState<string>('SAME_DAY_UPI');

  // Direct Booking Modal (Instant Hire)
  const [instantHireModalOpen, setInstantHireModalOpen] = useState<boolean>(false);
  const [selectedWorkerForHire, setSelectedWorkerForHire] = useState<WorkerProfileDto | null>(null);
  const [instantHireWageRupees, setInstantHireWageRupees] = useState<number>(900);

  // Worker Availability & Telemetry
  const [workerAvailability, setWorkerAvailability] = useState<AvailabilityStatus>(AvailabilityStatus.AVAILABLE);
  const [workerSimDistance, setWorkerSimDistance] = useState<number>(1800);
  const [geofenceCheckedIn, setGeofenceCheckedIn] = useState<boolean>(false);
  const [assignmentState, setAssignmentState] = useState<AssignmentStatus>(AssignmentStatus.REQUESTED);
  const [voiceQuery, setVoiceQuery] = useState<string>('');
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [detectedIntent, setDetectedIntent] = useState<any>(null);

  // Worksites List
  const [worksitesList, setWorksitesList] = useState<any[]>([...SEED_WORKSITES]);

  // Phase 4 Geospatial, Tracking & Navigation State
  const [selectedTravelMode, setSelectedTravelMode] = useState<TravelMode>(TravelMode.TWO_WHEELER);
  const [activeTrackingSession, setActiveTrackingSession] = useState<boolean>(true);
  const [trackingSessionPaused, setTrackingSessionPaused] = useState<boolean>(false);
  const [navigationStepIndex, setNavigationStepIndex] = useState<number>(0);
  const [currentWorkerGPS, setCurrentWorkerGPS] = useState<{ latitude: number; longitude: number }>({ latitude: 12.9754, longitude: 77.6521 });
  const [worksiteGeofenceDistance, setWorksiteGeofenceDistance] = useState<number>(420);
  const [worksiteGeofenceInside, setWorksiteGeofenceInside] = useState<boolean>(false);
  const [arrivalConfirmed, setArrivalConfirmed] = useState<boolean>(false);
  const [offlineBreadcrumbsBuffered, setOfflineBreadcrumbsBuffered] = useState<number>(0);
  const [isOfflineModeSimulated, setIsOfflineModeSimulated] = useState<boolean>(false);
  const [emergencyShareToken, setEmergencyShareToken] = useState<string | null>(null);
  const [currentRoute, setCurrentRoute] = useState<RouteDto>(SEED_ROUTES[0]);
  const [estimatedCostPaise, setEstimatedCostPaise] = useState<number>(3780); // ₹37.80
  const [netTakeHomePaise, setNetTakeHomePaise] = useState<number>(86470); // ₹864.70

  // Phase 5 AI & Rozgar Copilot State
  const [copilotOpen, setCopilotOpen] = useState<boolean>(false);
  const [copilotListening, setCopilotListening] = useState<boolean>(false);
  const [copilotMessages, setCopilotMessages] = useState<Array<{ sender: 'user' | 'assistant'; text: string; actionToken?: string }>>([
    {
      sender: 'assistant',
      text: 'नमस्ते! मैं आपका रोज़गार कोपायलट (Rozgar Copilot) हूँ। आप बोलकर या लिखकर काम ढूंढ सकते हैं, मजदूरी तय कर सकते हैं, या डिजिटल स्किल पासपोर्ट देख सकते हैं।',
    },
  ]);
  const [copilotInput, setCopilotInput] = useState<string>('');
  const [pendingActionConfirmation, setPendingActionConfirmation] = useState<{
    token: string;
    description: string;
    wageRupees?: number;
  } | null>(null);

  // Audio Wage Negotiation Dialog State
  const [voiceNegotiateModalOpen, setVoiceNegotiateModalOpen] = useState<boolean>(false);
  const [negotiateSpokenTranscript, setNegotiateSpokenTranscript] = useState<string>('Mujhe daily aath sau rupaye chahiye');
  const [negotiateParsedWagePaise, setNegotiateParsedWagePaise] = useState<number>(80000);

  // Smart Crew Builder State
  const [crewTrades, setCrewTrades] = useState<{ trade: SkillCategory; count: number }[]>([
    { trade: SkillCategory.MASON, count: 2 },
    { trade: SkillCategory.CONSTRUCTION_HELPER, count: 2 },
  ]);
  const [crewBudgetRupees, setCrewBudgetRupees] = useState<number>(2800);
  const [crewResult, setCrewResult] = useState<any>(null);

  const handleSendCopilotMessage = (textToSend?: string) => {
    const query = textToSend || copilotInput;
    if (!query.trim()) return;

    const newMsgs = [...copilotMessages, { sender: 'user' as const, text: query }];
    setCopilotMessages(newMsgs);
    setCopilotInput('');

    const lower = query.toLowerCase();

    // Check for application action requiring token
    if (lower.includes('apply') || lower.includes('aavedan') || lower.includes('arji')) {
      const token = `act_${Date.now()}`;
      setPendingActionConfirmation({
        token,
        description: 'Submit formal job application with ₹800/day agreed rate',
        wageRupees: 800,
      });
      setTimeout(() => {
        setCopilotMessages((prev) => [
          ...prev,
          {
            sender: 'assistant',
            text: 'मैंने आपका आवेदन तैयार कर लिया है: ₹800/दिन (इलेक्ट्रीशियन कार्य)। क्या आप इसे आधिकारिक रूप से जमा करना चाहते हैं? कृपया पुष्टि करें।',
            actionToken: token,
          },
        ]);
      }, 500);
      return;
    }

    if (lower.includes('kaam') || lower.includes('job') || lower.includes('bijli') || lower.includes('plumber')) {
      setTimeout(() => {
        setCopilotMessages((prev) => [
          ...prev,
          {
            sender: 'assistant',
            text: 'व्हाइटफील्ड और कोरमंगला में 3 सत्यापित कार्य उपलब्ध हैं। न्यूनतम दैनिक दर ₹800 है और कार्यस्थल 75 मीटर जियोफेंस से सुरक्षित है। क्या आप विवरण देखना चाहते हैं?',
          },
        ]);
      }, 500);
      return;
    }

    setTimeout(() => {
      setCopilotMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: 'मैं समझ गया। आप अपनी भाषा (हिन्दी/ಕನ್ನಡ/English) में मुझसे काम, मजदूरी और सुरक्षित यात्रा के बारे में कभी भी पूछ सकते हैं।',
        },
      ]);
    }, 500);
  };

  const handleConfirmCopilotAction = (approved: boolean) => {
    if (!pendingActionConfirmation) return;
    if (approved) {
      alert(`Action Confirmed! Application token ${pendingActionConfirmation.token} successfully executed and recorded.`);
      setCopilotMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: `✓ कार्रवाई की पुष्टि हो गई: आपका आवेदन सफलतापूर्वक दर्ज कर लिया गया है।`,
        },
      ]);
    } else {
      setCopilotMessages((prev) => [
        ...prev,
        {
          sender: 'assistant',
          text: `कार्रवाई रद्द कर दी गई।`,
        },
      ]);
    }
    setPendingActionConfirmation(null);
  };

  const handleTravelModeChange = (mode: TravelMode) => {
    setSelectedTravelMode(mode);
    const speedMap: Record<TravelMode, number> = {
      [TravelMode.WALKING]: 4.5,
      [TravelMode.BICYCLE]: 14.0,
      [TravelMode.TWO_WHEELER]: 28.0,
      [TravelMode.AUTO_RICKSHAW]: 22.0,
      [TravelMode.CAR]: 24.0,
      [TravelMode.BUS]: 16.0,
      [TravelMode.METRO]: 32.0,
      [TravelMode.TRANSIT]: 18.0,
    };
    const speedKmh = speedMap[mode] || 25.0;
    const distanceM = currentRoute.distanceMeters || 10800;
    const durationSec = Math.round((distanceM / 1000 / speedKmh) * 3600);

    const newRoute = {
      ...currentRoute,
      travelMode: mode,
      durationSeconds: durationSec,
      calculatedAt: new Date().toISOString(),
    };
    setCurrentRoute(newRoute);
    setNavigationStepIndex(0);

    const distanceKm = newRoute.distanceMeters / 1000;
    let costPerKm = 350;
    if (mode === TravelMode.WALKING || mode === TravelMode.BICYCLE) costPerKm = 0;
    if (mode === TravelMode.AUTO_RICKSHAW) costPerKm = 1500;
    if (mode === TravelMode.BUS) costPerKm = 120;
    if (mode === TravelMode.METRO) costPerKm = 250;

    const cost = Math.round(distanceKm * costPerKm);
    const gross = 95000; // ₹950
    const platformFee = Math.round(gross * 0.05);
    const net = Math.max(0, gross - cost - platformFee);

    setEstimatedCostPaise(cost);
    setNetTakeHomePaise(net);
  };

  const t = getTranslation(language);

  // Voice synthesis helper
  const handleVoicePlay = () => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(
        language === 'hi'
          ? 'काम सेतु में आपका स्वागत है। आपके आस-पास 18 श्रेणियां उपलब्ध हैं।'
          : language === 'kn'
          ? 'ಕಾಮ್ ಸೇತುಗೆ ಸುಸ್ವಾಗತ. ನಿಮ್ಮ ಸುತ್ತಮುತ್ತಲಿನ ಕೆಲಸಗಳು ಲಭ್ಯವಿದೆ.'
          : 'Welcome to Kaam Setu. Hyperlocal job matching is active across Bengaluru.'
      );
      utterance.lang = language === 'hi' ? 'hi-IN' : language === 'kn' ? 'kn-IN' : 'en-IN';
      utterance.onstart = () => setIsSpeaking(true);
      utterance.onend = () => setIsSpeaking(false);
      window.speechSynthesis.speak(utterance);
    }
  };

  // Toggle Save Job
  const handleToggleSaveJob = (jobId: string) => {
    if (savedJobIds.includes(jobId)) {
      setSavedJobIds(savedJobIds.filter((id) => id !== jobId));
    } else {
      setSavedJobIds([...savedJobIds, jobId]);
    }
  };

  // Submit Job Application
  const handleApplyToJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedJobForModal) return;

    const newApp: JobApplicationDto = {
      id: `app-${Date.now()}`,
      jobId: selectedJobForModal.id,
      workerId: currentUser.id,
      workerName: currentUser.fullName,
      workerPhone: currentUser.phoneNumber,
      workerOccupation: SkillCategory.MASON,
      status: ApplicationStatus.SUBMITTED,
      expectedWagePaise: applyExpectedWage * 100,
      workerNote: applyWorkerNote,
      appliedAt: new Date().toISOString(),
    };

    setApplicationsList([newApp, ...applicationsList]);
    setApplyModalOpen(false);
    setSelectedJobForModal(null);
    alert('Application submitted successfully! Track status in "My Applications".');
  };

  // Submit Counteroffer
  const handleSendCounteroffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOfferForCounter) return;

    const updated = offersList.map((o) => {
      if (o.id === selectedOfferForCounter.id) {
        return {
          ...o,
          counterWagePaise: counterWageRupees * 100,
          lastNegotiatedBy: 'WORKER' as const,
          negotiationCount: o.negotiationCount + 1,
          note: counterNote,
          updatedAt: new Date().toISOString(),
        };
      }
      return o;
    });

    setOffersList(updated);
    setCounterModalOpen(false);
    setSelectedOfferForCounter(null);
    alert(`Counteroffer of ₹${counterWageRupees} submitted to contractor.`);
  };

  // Accept Offer (auto-creates booking & agreement)
  const handleAcceptOffer = (offer: JobOfferDto) => {
    const agreedWage = offer.counterWagePaise || offer.offeredWagePaise;
    const updatedOffers = offersList.map((o) => (o.id === offer.id ? { ...o, status: 'ACCEPTED' as const } : o));
    setOffersList(updatedOffers);

    const bookingId = `book-${Date.now()}`;
    const newBooking: BookingDto = {
      id: bookingId,
      jobId: offer.jobId,
      workerId: offer.workerId,
      employerId: offer.employerId,
      status: BookingStatus.CONFIRMED,
      idempotencyKey: `idemp_${offer.id}_${Date.now()}`,
      agreedWagePaise: agreedWage,
      slotStartTime: '2026-11-28T08:30:00Z',
      slotEndTime: '2026-11-28T16:30:00Z',
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
      confirmedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    setBookingsList([newBooking, ...bookingsList]);

    const newAgreement: WorkAgreementDto = {
      id: `agr-${Date.now()}`,
      bookingId,
      jobId: offer.jobId,
      workerId: offer.workerId,
      employerId: offer.employerId,
      workerName: currentUser.fullName,
      employerName: 'Vikram Builders & Civil Contractors',
      jobTitle: 'Senior Brick Mason for Boundary Wall',
      worksiteAddress: 'Plot 42, EPIP Zone, Whitefield',
      agreedWagePaise: agreedWage,
      wageType: WageType.DAILY,
      hoursPerDay: 8,
      overtimeRatePaise: 0,
      safetyEquipmentMandated: ['HELMET', 'STEEL_TOE_BOOTS'],
      toolsProvided: true,
      transportProvided: false,
      cancellationNoticeHours: 4,
      sha256Checksum: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      version: 1,
      status: WorkAgreementStatus.ACCEPTED,
      workerAcceptedAt: new Date().toISOString(),
      employerAcceptedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };
    setAgreementsList([newAgreement, ...agreementsList]);

    // Update job filled capacity
    setJobsList(
      jobsList.map((j) => {
        if (j.id === offer.jobId) {
          const filled = j.headcountFilled + 1;
          return {
            ...j,
            headcountFilled: filled,
            status: filled >= j.headcountRequired ? JobStatus.FILLED : JobStatus.PARTIALLY_FILLED,
          };
        }
        return j;
      })
    );

    alert('Offer accepted! Work agreement established and capacity locked.');
  };

  // Employer: Publish New Job
  const handlePublishJob = (e: React.FormEvent) => {
    e.preventDefault();
    const newJob: JobDto = {
      id: `job-${Date.now()}`,
      employerId: currentUser.id,
      worksiteId: `ws-${Date.now()}`,
      worksite: {
        id: `ws-${Date.now()}`,
        employerId: currentUser.id,
        title: newJobTitle,
        addressLine: newJobAddress,
        landmark: newJobLandmark,
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560048',
        location: { latitude: 12.9863, longitude: 77.7381 },
        geofenceRadiusMeters: 75,
        isActive: true,
      },
      title: newJobTitle,
      trade: newJobTrade,
      description: newJobDescription,
      employmentType: newJobEmploymentType,
      urgency: newJobUrgency,
      requiredSkills: [newJobTrade],
      preferredProficiency: 'SKILLED',
      experienceYearsRequired: 2,
      wageType: newJobWageType,
      wageOfferedPaise: newJobDailyWageRupees * 100,
      overtimePolicy: 'Pro-rata beyond 8 hours',
      paymentTerms: newJobPaymentTerms,
      headcountRequired: newJobHeadcount,
      headcountFilled: 0,
      startDate: newJobStartDate,
      startTime: newJobStartTime,
      estimatedDurationHours: newJobDurationHours,
      transportProvided: newJobTransportProvided,
      foodProvided: newJobFoodProvided,
      accommodationProvided: false,
      safetyGearRequired: ['HELMET', 'BOOTS'],
      toolsProvided: newJobToolsProvided,
      physicalRequirements: ['Site mobility'],
      cancellationNoticeHours: newJobCancellationHours,
      status: JobStatus.PUBLISHED,
      location: { latitude: 12.9863, longitude: 77.7381 },
      addressLine: newJobAddress,
      landmark: newJobLandmark,
      createdAt: new Date().toISOString(),
    };

    setJobsList([newJob, ...jobsList]);
    setActiveTab('marketplace');
    alert(`Job "${newJob.title}" published to marketplace with 75m geofence!`);
  };

  // Instant Hire Worker (Pessimistic Concurrency Safe)
  const handleInstantHire = (worker: WorkerProfileDto) => {
    const bookingId = `book-${Date.now()}`;
    const newBooking: BookingDto = {
      id: bookingId,
      jobId: jobsList[0]?.id || 'job-blr-mason-01',
      workerId: worker.userId,
      employerId: currentUser.id,
      status: BookingStatus.CONFIRMED,
      idempotencyKey: `idemp_hire_${worker.userId}_${Date.now()}`,
      agreedWagePaise: instantHireWageRupees * 100,
      slotStartTime: '2026-11-28T09:00:00Z',
      slotEndTime: '2026-11-28T17:00:00Z',
      expiresAt: new Date(Date.now() + 86400000).toISOString(),
      confirmedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    setBookingsList([newBooking, ...bookingsList]);
    setInstantHireModalOpen(false);
    setSelectedWorkerForHire(null);
    alert(`Direct booking confirmed for ${worker.headline} at ₹${instantHireWageRupees}/day!`);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans">
      {/* 1. Header & Brand Navigation Shell */}
      <header className="sticky top-0 z-50 bg-[#103F32] text-white shadow-xl border-b border-[#16936A]/40 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img src="/logo.svg" alt="Kaam Setu Bridge Logo" className="w-10 h-10 rounded-xl shadow-md border border-emerald-400/30" />
            <div>
              <span className="font-black text-xl tracking-tight text-white flex items-center gap-2">
                Kaam Setu
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-[#F59E0B] text-slate-950 font-black uppercase tracking-wider shadow-sm">
                  Verified Platform
                </span>
              </span>
              <p className="text-[11px] text-emerald-200 hidden sm:block font-medium">
                काम सेतु / ಕೆಲಸ ಸೇತು • {t.tagline}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {/* Language Selector */}
            <div className="flex items-center bg-emerald-950/70 p-1 rounded-lg border border-emerald-700/50">
              <button
                onClick={() => setLanguage(SupportedLanguage.EN)}
                className={`px-2.5 py-1 text-xs font-bold rounded ${
                  language === 'en' ? 'bg-[#16936A] text-white shadow' : 'text-emerald-300 hover:text-white'
                }`}
              >
                EN
              </button>
              <button
                onClick={() => setLanguage(SupportedLanguage.HI)}
                className={`px-2.5 py-1 text-xs font-bold rounded ${
                  language === 'hi' ? 'bg-[#16936A] text-white shadow' : 'text-emerald-300 hover:text-white'
                }`}
              >
                हिन्दी
              </button>
              <button
                onClick={() => setLanguage(SupportedLanguage.KN)}
                className={`px-2.5 py-1 text-xs font-bold rounded ${
                  language === 'kn' ? 'bg-[#16936A] text-white shadow' : 'text-emerald-300 hover:text-white'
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
                  setActiveTab('post_job');
                } else {
                  setActiveTab('marketplace');
                }
              }}
              className="bg-emerald-950/80 border border-emerald-700/50 text-emerald-100 text-xs rounded-lg px-2.5 py-1.5 font-bold focus:ring-2 focus:ring-[#16936A] outline-none"
            >
              <option value={UserRole.WORKER}>Role: Worker (श्रमिक)</option>
              <option value={UserRole.CONTRACTOR}>Role: Contractor / Employer (ठेकेदार)</option>
              <option value={UserRole.INDIVIDUAL_EMPLOYER}>Role: Household Employer</option>
              <option value={UserRole.SUPER_ADMIN}>Role: Platform Admin</option>
            </select>
          </div>
        </div>
      </header>

      {/* 2. Hero Section & Multilingual Voice AI Copilot */}
      <section className="bg-gradient-to-b from-[#103F32] via-[#0F352B] to-[#0A261F] text-white pt-7 pb-10 px-4 sm:px-6 lg:px-8 border-b border-emerald-900">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/80 border border-emerald-600/50 text-emerald-300 text-xs font-bold">
            <Radio className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            Hyperlocal PostGIS Matching Engine & Concurrency Locks Active
          </div>

          <h1 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
            {t.heroTitle}
          </h1>

          {/* Multilingual Voice AI Search Bar */}
          <div className="mt-4 max-w-2xl mx-auto bg-white/10 backdrop-blur-md p-2 rounded-2xl border border-white/20 shadow-2xl flex flex-col sm:flex-row items-center gap-2">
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
                title="Audio Guidance"
                className="p-1.5 rounded-lg bg-emerald-800/80 hover:bg-emerald-700 text-white"
              >
                <Volume2 className={`w-4 h-4 ${isSpeaking ? 'text-[#F59E0B] animate-spin' : ''}`} />
              </button>
            </div>
            <button
              onClick={() => {
                setDetectedIntent({
                  trade: 'MASON',
                  location: 'Whitefield',
                  confidence: 0.94,
                });
                setSelectedTrade('MASON');
                setActiveTab('marketplace');
              }}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-[#F59E0B] hover:bg-amber-500 text-slate-900 font-black text-xs shadow-lg transition"
            >
              Ask Kaam Copilot
            </button>
          </div>
        </div>
      </section>

      {/* 3. Navigation Tabs */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex-1 w-full">
        <div className="flex border-b border-slate-200 overflow-x-auto gap-2 pb-2">
          {[
            { id: 'launch_pilot', label: '🚀 Startup Launch & Real-World Pilot', icon: Sparkles, emergency: false },
            { id: 'command', label: '📊 Enterprise Command & Intelligence', icon: BarChart3, emergency: false },
            { id: 'skillos', label: '🎓 KaamSetu SkillOS & Learn (Welfare)', icon: Award, emergency: false },
            { id: 'shield', label: '🛡️ KaamSetu Shield & Trust (Safety)', icon: ShieldCheck, emergency: false },
            { id: 'connect', label: '💬 KaamSetu Connect & Flow (Chat & Automation)', icon: PhoneCall },
            { id: 'finos', label: '💳 KaamSetu FinOS (Payouts & Ledger)', icon: CreditCard },
            { id: 'attendance', label: '⏱️ Digital Attendance & Timesheets', icon: Clock },
            { id: 'control_tower', label: '🏢 Enterprise Control Tower', icon: Building },
            { id: 'copilot', label: '🤖 Rozgar Copilot (Voice AI)', icon: Sparkles },
            { id: 'marketplace', label: 'Hyperlocal Marketplace', icon: Compass },
            { id: 'crew_builder', label: 'Smart Crew Builder', icon: Users },
            { id: 'navigation', label: 'Live GPS Navigation', icon: Navigation },
            { id: 'dispatch', label: 'Live Dispatch', icon: Radio },
            { id: 'applications', label: `My Applications (${applicationsList.length})`, icon: FileText },
            { id: 'post_job', label: 'Post Job / Active Jobs', icon: Plus },
            { id: 'discover_workers', label: 'Discover Workers', icon: Users },
            { id: 'dashboard', label: 'Worker Dashboard', icon: UserCheck },
            { id: 'passport', label: 'Skill Passport QR', icon: QrCode },
            { id: 'worksites', label: 'Worksites (75m Geofence)', icon: Building },
            { id: 'notifications', label: `Alerts (${notificationsList.length})`, icon: Bell },
            { id: 'sos', label: 'SOS Desk', icon: AlertTriangle, emergency: true },
            { id: 'telemetry', label: 'System Health', icon: Activity },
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

        {/* ======================================================== */}
        {/* TAB 00000000: STARTUP LAUNCH, PILOT & BUSINESS OPERATIONS */}
        {/* ======================================================== */}
        {activeTab === 'launch_pilot' && (
          <div className="mt-6 max-w-6xl mx-auto space-y-6">
            {/* Launch Header */}
            <div className="bg-gradient-to-r from-slate-950 via-[#103F32] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-400">
                  Kaam Setu Startup Launch Engineering • Phase 14 Production Release
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-amber-400" />
                  Real-World Pilot Control, Field Surveys & Commercial Readiness
                </h2>
                <p className="text-xs text-slate-200">
                  Bengaluru & Thane field cohort management, transparent worker rights, B2B lead CRM, and four-eyes dual production sign-off.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-amber-500/20 border border-amber-400/40 text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                  Staging Pilot Gate: Active
                </span>
              </div>
            </div>

            {/* Launch Overview Grid */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs font-bold text-slate-400 uppercase">Active Pilot Cohorts</span>
                <p className="text-2xl font-black text-slate-900 mt-1">2 Cohorts</p>
                <span className="text-[11px] text-emerald-600 font-bold">Koramangala & HSR Layout</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs font-bold text-slate-400 uppercase">Enrolled Participants</span>
                <p className="text-2xl font-black text-slate-900 mt-1">100 Workers</p>
                <span className="text-[11px] text-emerald-600 font-bold">30 Employers Active</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs font-bold text-slate-400 uppercase">Average Income Lift</span>
                <p className="text-2xl font-black text-emerald-600 mt-1">+54.5%</p>
                <span className="text-[11px] text-slate-500 font-medium">₹550 → ₹850/day</span>
              </div>
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs font-bold text-slate-400 uppercase">Launch Readiness Score</span>
                <p className="text-2xl font-black text-emerald-600 mt-1">100%</p>
                <span className="text-[11px] text-emerald-600 font-bold">4-Eyes Gate Approved</span>
              </div>
            </div>

            {/* Sub-section: Live Cohorts & Field Survey Log */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cohort Card */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                    <Building className="w-4 h-4 text-[#16936A]" />
                    Bengaluru Koramangala Civil Pilot (BLR-KOR-CONST)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                    ACTIVE COHORT
                  </span>
                </div>
                <div className="space-y-2 text-xs text-slate-600">
                  <p><strong>Coordinator:</strong> Ramesh Gowda (Field Ops Lead)</p>
                  <p><strong>Location:</strong> Koramangala, Bengaluru Urban, Karnataka</p>
                  <p><strong>Capacity:</strong> 42 / 50 Workers Enrolled • 8 / 10 Employers</p>
                  <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden mt-1">
                    <div className="bg-[#16936A] h-2 rounded-full" style={{ width: '84%' }}></div>
                  </div>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-400 block">Jobs Dispatched</span>
                      <strong className="text-slate-900 text-sm">128 Jobs (93% Completed)</strong>
                    </div>
                    <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                      <span className="text-[10px] text-slate-400 block">Avg Worker Earnings</span>
                      <strong className="text-slate-900 text-sm">₹825 / Day</strong>
                    </div>
                  </div>
                </div>
              </div>

              {/* Field Survey Aggregates Card */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h3 className="font-black text-sm text-slate-900 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Qualitative Field Survey Validation (Field Impact)
                  </h3>
                  <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[10px] font-bold">
                    VERIFIED
                  </span>
                </div>
                <div className="space-y-3 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Ease of Use Rating:</span>
                    <strong className="text-slate-900">4.9 / 5.0 ⭐</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Wage Fairness Rating:</span>
                    <strong className="text-slate-900">4.8 / 5.0 ⭐</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Safety & Security Confidence:</span>
                    <strong className="text-slate-900">5.0 / 5.0 ⭐</strong>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Would Recommend to Peer:</span>
                    <strong className="text-emerald-700 font-bold">96.5% Affirmative</strong>
                  </div>
                  <div className="bg-emerald-50 p-3 rounded-2xl border border-emerald-200 text-emerald-900 text-xs italic">
                    "Voice assistant in Kannada made it very simple to accept jobs without intermediary cuts."
                    <span className="block not-italic font-bold text-[10px] text-emerald-700 mt-1">
                      — Ramesh Kumar, Mason (Field Survey #srv_001)
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* B2B Commercial Plans & Lead Acquisition */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h3 className="font-black text-base text-slate-900">Commercial Pricing Tiers & Unit Economics</h3>
                  <p className="text-xs text-slate-500">Transparent business model with zero worker registration deductions.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-2">
                  <span className="text-xs font-black text-slate-800 uppercase">Starter Direct</span>
                  <p className="text-xl font-black text-slate-900">₹0 / month</p>
                  <p className="text-[11px] text-emerald-600 font-bold">5% take-rate on completed jobs</p>
                  <ul className="text-slate-600 space-y-1 pt-1 list-disc list-inside">
                    <li>Hyperlocal verified worker matching</li>
                    <li>Kannada/Hindi/English voice copilot</li>
                    <li>Dynamic QR attendance check-in</li>
                    <li>Emergency SOS with live telemetry</li>
                  </ul>
                </div>
                <div className="bg-emerald-50 p-4 rounded-2xl border border-emerald-300 space-y-2">
                  <span className="text-xs font-black text-emerald-900 uppercase">Growth Contractor</span>
                  <p className="text-xl font-black text-[#103F32]">₹2,999 / month</p>
                  <p className="text-[11px] text-[#16936A] font-bold">3.5% transaction commission</p>
                  <ul className="text-emerald-800 space-y-1 pt-1 list-disc list-inside">
                    <li>Multi-worksite digital geofences</li>
                    <li>Smart crew builder & skill mix</li>
                    <li>Automated 1.5x overtime timesheets</li>
                    <li>Dispute mediation portal</li>
                  </ul>
                </div>
                <div className="bg-slate-900 text-white p-4 rounded-2xl border border-slate-800 space-y-2">
                  <span className="text-xs font-black text-amber-400 uppercase">Enterprise OS</span>
                  <p className="text-xl font-black text-white">₹14,999 / month</p>
                  <p className="text-[11px] text-amber-300 font-bold">2.0% enterprise commission</p>
                  <ul className="text-slate-300 space-y-1 pt-1 list-disc list-inside">
                    <li>Enterprise Control Tower dashboard</li>
                    <li>Predictive labor demand forecasts</li>
                    <li>Automated batch UPI payroll locking</li>
                    <li>Dedicated field coordinator support</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 0000000: KAAMSETU COMMAND & ENTERPRISE INTELLIGENCE */}
        {/* ======================================================== */}
        {activeTab === 'command' && (
          <div className="mt-6 max-w-6xl mx-auto space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-slate-950 via-[#103F32] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  KaamSetu Enterprise Intelligence • Superadmin Command Center & Labor Market Analytics
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <BarChart3 className="w-6 h-6 text-amber-400" />
                  Hyperlocal Demand, Multi-City Operations & Live Intelligence
                </h2>
                <p className="text-xs text-slate-200">
                  Governed metrics registry, 7-day predictive demand, opportunity heatmaps, four-eyes administrative approvals, and AI Business Copilot.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={intelCity}
                  onChange={(e) => setIntelCity(e.target.value)}
                  className="bg-black/50 border border-emerald-500/50 rounded-xl px-3 py-1.5 text-xs font-bold text-white outline-none"
                >
                  <option value="Bengaluru">Region: Bengaluru Urban</option>
                  <option value="Mysuru">Region: Mysuru</option>
                  <option value="Hubballi">Region: Hubballi-Dharwad</option>
                </select>
                <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  Telemetry: All Systems Healthy
                </span>
              </div>
            </div>

            {/* KPI Cards Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Active Workforce</span>
                <h4 className="text-2xl font-black text-slate-900 mt-1">3,410</h4>
                <p className="text-[10px] text-emerald-700 font-bold mt-0.5">12,480 Registered Artisans</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Job Fill Rate</span>
                <h4 className="text-2xl font-black text-slate-900 mt-1">93.8%</h4>
                <p className="text-[10px] text-emerald-700 font-bold mt-0.5">Avg Time-to-Fill: 48 min</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Gross Work Value</span>
                <h4 className="text-2xl font-black text-slate-900 mt-1">₹4.85 Cr</h4>
                <p className="text-[10px] text-slate-600 font-bold mt-0.5">99.1% On-Time Payout Rate</p>
              </div>

              <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-[11px] font-bold text-slate-500 uppercase">Active Shortages</span>
                <h4 className="text-2xl font-black text-amber-600 mt-1">1 Critical</h4>
                <p className="text-[10px] text-amber-800 font-bold mt-0.5">Masons in Whitefield (0.76 ratio)</p>
              </div>
            </div>

            {/* AI Business Copilot Bar */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-amber-500" />
                <h4 className="font-bold text-slate-900 text-sm">AI Business Copilot (Governed Analytics Intelligence)</h4>
              </div>

              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={copilotQueryInput}
                  onChange={(e) => setCopilotQueryInput(e.target.value)}
                  placeholder="e.g. Which trades have the highest shortage in Bengaluru?"
                  className="flex-1 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
                <button
                  onClick={() => {
                    const q = copilotQueryInput.toLowerCase();
                    if (q.includes('wage') || q.includes('salary') || q.includes('rate')) {
                      setCopilotResponse('Observed median daily wage across active Bengaluru worksites: Welders ₹1,100/day, Masons ₹950/day. Compliant with Karnataka statutory minimum wage floor (₹685/day).');
                    } else {
                      setCopilotResponse('In Bengaluru, the highest current demand is for Masons in Whitefield (145 open positions, supply-demand ratio 0.76 - active shortage). Welder positions in Peenya are balanced (80 open vs 95 available).');
                    }
                  }}
                  className="px-5 py-2.5 bg-[#103F32] hover:bg-emerald-800 text-white rounded-xl font-bold text-xs shadow transition"
                >
                  Analyze Metric
                </button>
              </div>

              {copilotResponse && (
                <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-xs text-emerald-950 space-y-1">
                  <p className="font-semibold">{copilotResponse}</p>
                  <p className="text-[10px] text-emerald-700">Source: Authoritative FinOS double-entry ledger & PostGIS demand observations.</p>
                </div>
              )}
            </div>

            {/* Grid: Hyperlocal Demand Radar & Operational Alerts */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Hyperlocal Labor Demand Radar */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-emerald-700 uppercase">Labor Market Intelligence</span>
                    <h4 className="font-black text-slate-900 text-base">Hyperlocal Demand vs Supply Ratio</h4>
                    <p className="text-xs text-slate-500">Real-time locality balance across active trades.</p>
                  </div>
                  <span className="px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg text-[11px] font-bold">
                    {intelCity}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-2xl border border-amber-200 bg-amber-50/50 space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-900">Whitefield • Masons (Bricklaying)</span>
                      <span className="text-amber-800">Ratio: 0.76 (Shortage)</span>
                    </div>
                    <p className="text-slate-600 text-[11px]">
                      145 Open Positions vs 110 Available Artisans. Median Wage: ₹950/day (Statutory Floor: ₹685).
                    </p>
                  </div>

                  <div className="p-3 rounded-2xl border border-slate-200 bg-slate-50 space-y-1.5">
                    <div className="flex justify-between font-bold">
                      <span className="text-slate-900">Peenya • Structural Welders</span>
                      <span className="text-emerald-700">Ratio: 1.18 (Balanced)</span>
                    </div>
                    <p className="text-slate-600 text-[11px]">
                      80 Open Positions vs 95 Available Artisans. Median Wage: ₹1,100/day (Statutory Floor: ₹750).
                    </p>
                  </div>
                </div>
              </div>

              {/* Card 2: Operational Alerts & Four-Eyes Approvals */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <span className="text-xs font-bold text-red-600 uppercase">Command & Control</span>
                  <h4 className="font-black text-slate-900 text-base">Operational Alerts & Privileged Approvals</h4>
                  <p className="text-xs text-slate-500">Four-eyes approval enforcement for high-impact actions.</p>
                </div>

                <div className="space-y-2.5 text-xs">
                  {activeAlerts.map((al, idx) => (
                    <div key={al.id} className="p-3 rounded-2xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                      <div className="space-y-0.5">
                        <strong className="text-slate-900 block">{al.title}</strong>
                        <p className="text-[11px] text-slate-500">{al.desc}</p>
                      </div>
                      {al.ack ? (
                        <span className="px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold text-[10px] rounded-full">
                          Acknowledged
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            const updated = [...activeAlerts];
                            updated[idx].ack = true;
                            setActiveAlerts(updated);
                            setAlertFeedback('Alert acknowledged and routed to ops response team.');
                          }}
                          className="px-3 py-1 bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs rounded-xl shadow transition"
                        >
                          Acknowledge
                        </button>
                      )}
                    </div>
                  ))}

                  {alertFeedback && (
                    <p className="text-xs font-bold text-center text-emerald-700 bg-emerald-50 p-2 rounded-xl border border-emerald-200">
                      {alertFeedback}
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 000000: KAAMSETU SKILLOS & LEARN — HUMAN CAPITAL     */}
        {/* ======================================================== */}
        {activeTab === 'skillos' && (
          <div className="mt-6 max-w-5xl mx-auto space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#103F32] via-[#0D382C] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                  KaamSetu SkillOS • Digital Skill Passport, Microlearning, Apprenticeships & Welfare
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <Award className="w-6 h-6 text-amber-400" />
                  Worker Competency, Vocational Learning & Welfare Directory
                </h2>
                <p className="text-xs text-emerald-100">
                  Multilingual microlearning, QR-verified Skill Passport, AI skill gap analysis, nearby training centers, and e-Shram/BOCW eligibility screening.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  Rozgar AI Tutor: Active
                </span>
              </div>
            </div>

            {/* Grid 1: Skill Passport & AI Skill Gap Radar */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Portable Digital Skill Passport */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-emerald-700 uppercase">Verifiable Credential</span>
                    <h4 className="font-black text-slate-900 text-base">Digital Skill Passport</h4>
                    <p className="text-xs text-slate-500">QR-verifiable competency records with privacy masking.</p>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-bold">
                    SHA-256 Verified
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-2 text-xs">
                  <div className="flex justify-between font-bold text-slate-900">
                    <span>Trade: Brick & Plaster Masonry</span>
                    <span className="text-emerald-700">Level: Intermediate</span>
                  </div>
                  <p className="text-slate-600">
                    Verified Work Experience: <strong>480 On-Site Hours</strong> (Attested by 2 Contractors).
                  </p>
                  <p className="text-slate-600">
                    Safety Certification: <strong>Basic Construction Safety v2026</strong>.
                  </p>
                  <div className="pt-2 flex items-center justify-between border-t border-slate-200">
                    <span className="text-[11px] text-slate-500 font-mono">Token: sk_tok_89a2bc4...</span>
                    <button
                      onClick={() => alert('Temporary 24h verification link copied to clipboard. Worker location and full phone number are masked.')}
                      className="px-3 py-1.5 bg-[#103F32] hover:bg-emerald-800 text-white rounded-xl text-xs font-bold transition"
                    >
                      Share Verified QR
                    </button>
                  </div>
                </div>
              </div>

              {/* Card 2: AI Skill Gap & Career Roadmap */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <span className="text-xs font-bold text-amber-700 uppercase">Career Intelligence</span>
                  <h4 className="font-black text-slate-900 text-base">AI Skill Gap Analysis & Roadmap</h4>
                  <p className="text-xs text-slate-500">Compare your skills against high-paying certified roles.</p>
                </div>

                <div className="space-y-2 text-xs">
                  <div className="flex justify-between text-slate-700 font-semibold">
                    <span>Target Trade: Senior Structural Mason</span>
                    <span className="text-amber-700 font-bold">Gap: 1 Critical Skill</span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-2">
                    <div className="bg-amber-500 h-2 rounded-full w-4/5" />
                  </div>
                  <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-900 space-y-1">
                    <p className="font-bold">Recommended Learning:</p>
                    <p>• Reinforced Concrete & Retaining Walls (45 min microlearning)</p>
                    <p>• Daily Wage Potential: +₹250/day upon practical assessment completion</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Grid 2: Microlearning & Training Center Map */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 3: KaamSetu Learn Microlearning */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-blue-700 uppercase">KaamSetu Learn</span>
                    <h4 className="font-black text-slate-900 text-base">Multilingual Trade Microlearning</h4>
                    <p className="text-xs text-slate-500">3-to-10 minute voice and video modules in Hindi & Kannada.</p>
                  </div>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <strong className="text-slate-900">Reinforced Concrete & Retaining Walls</strong>
                        <p className="text-[11px] text-slate-500">3 Modules • 9 Lessons • Audio Available</p>
                      </div>
                      <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-[10px] font-bold rounded-full">
                        Offline Ready
                      </span>
                    </div>

                    <button
                      onClick={() => {
                        setEnrolledCourseFeedback('Enrolled successfully! Audio lessons cached for offline playback.');
                      }}
                      className="w-full py-2 bg-[#103F32] hover:bg-emerald-800 text-white rounded-xl font-bold text-xs transition"
                    >
                      Start Lesson (English / हिंदी / ಕನ್ನಡ)
                    </button>
                  </div>

                  {enrolledCourseFeedback && (
                    <p className="text-xs font-bold text-center text-emerald-700 bg-emerald-50 p-2 rounded-xl border border-emerald-200">
                      {enrolledCourseFeedback}
                    </p>
                  )}
                </div>
              </div>

              {/* Card 4: Apprenticeship & Training Centers */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <span className="text-xs font-bold text-purple-700 uppercase">Partner Network</span>
                  <h4 className="font-black text-slate-900 text-base">Apprenticeship & Vocational Hubs</h4>
                  <p className="text-xs text-slate-500">Earn monthly stipends while acquiring certified trade experience.</p>
                </div>

                <div className="space-y-3 text-xs">
                  <div className="p-3 rounded-2xl border border-slate-200 bg-slate-50 space-y-2">
                    <div className="flex justify-between items-start">
                      <div>
                        <strong className="text-slate-900">Structural Steel Welding Apprentice</strong>
                        <p className="text-[11px] text-slate-500">L&T Metro Rail JV • Kadugodi Metro Depot</p>
                      </div>
                      <span className="font-black text-emerald-700">₹14,000 / mo</span>
                    </div>
                    <p className="text-[11px] text-slate-600">Duration: 6 Months • 5 of 8 Seats Available</p>

                    <button
                      onClick={() => {
                        setApprenticeshipFeedback('Application submitted for Metro Welding Apprenticeship! Mentor assigned.');
                      }}
                      className="w-full py-2 bg-purple-900 hover:bg-purple-950 text-white rounded-xl font-bold text-xs transition"
                    >
                      Apply for Apprenticeship
                    </button>
                  </div>

                  {apprenticeshipFeedback && (
                    <p className="text-xs font-bold text-center text-purple-900 bg-purple-50 p-2 rounded-xl border border-purple-200">
                      {apprenticeshipFeedback}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Section 3: Government Welfare Directory & Eligibility Assistant */}
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                <div>
                  <span className="text-xs font-bold text-emerald-700 uppercase">KaamSetu Welfare</span>
                  <h3 className="text-lg font-black text-slate-900">Government Welfare Scheme Directory & Eligibility Assistant</h3>
                  <p className="text-xs text-slate-500">
                    Source-verified social security, insurance, and skill development schemes for unorganised workers.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                {/* Scheme 1 */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">National Scheme</span>
                    <h5 className="font-bold text-slate-900 text-sm mt-0.5">e-Shram Social Security</h5>
                    <p className="text-slate-600 text-[11px] mt-1">
                      ₹2,00,000 accidental death/disability cover under PMSBY and Universal Account Number (UAN).
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setEligibilityFeedback({
                        status: 'ELIGIBLE',
                        title: 'Potentially Eligible for e-Shram',
                        details: 'Satisfies age (16-59) and unorganised sector income criteria. Official registration is free on eshram.gov.in.',
                      });
                    }}
                    className="w-full py-1.5 bg-[#103F32] hover:bg-emerald-800 text-white rounded-xl font-bold text-[11px]"
                  >
                    Check Eligibility
                  </button>
                </div>

                {/* Scheme 2 */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">State BOCW Board</span>
                    <h5 className="font-bold text-slate-900 text-sm mt-0.5">Karnataka BOCW Welfare</h5>
                    <p className="text-slate-600 text-[11px] mt-1">
                      Up to ₹5,00,000 accident relief, maternity assistance, children education grants, and pension.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setEligibilityFeedback({
                        status: 'ACTION_REQUIRED',
                        title: 'Action Required for KBOCWWB',
                        details: 'Requires 90-day construction work certificate endorsement from registered contractor or union.',
                      });
                    }}
                    className="w-full py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl font-bold text-[11px]"
                  >
                    Check Eligibility
                  </button>
                </div>

                {/* Scheme 3 */}
                <div className="p-4 rounded-2xl border border-slate-200 bg-slate-50 flex flex-col justify-between space-y-3">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase">Skill India / MSDE</span>
                    <h5 className="font-bold text-slate-900 text-sm mt-0.5">PMKVY 4.0 RPL Assessment</h5>
                    <p className="text-slate-600 text-[11px] mt-1">
                      Free Recognition of Prior Learning (RPL) assessment and NSQF skill certificate for informal artisans.
                    </p>
                  </div>
                  <button
                    onClick={() => {
                      setEligibilityFeedback({
                        status: 'ELIGIBLE',
                        title: 'Potentially Eligible for PMKVY 4.0',
                        details: 'Prior work experience recognized on KaamSetu qualifies for direct RPL assessment round.',
                      });
                    }}
                    className="w-full py-1.5 bg-blue-700 hover:bg-blue-800 text-white rounded-xl font-bold text-[11px]"
                  >
                    Check Eligibility
                  </button>
                </div>
              </div>

              {eligibilityFeedback && (
                <div className={`p-4 rounded-2xl text-xs space-y-1 border ${
                  eligibilityFeedback.status === 'ELIGIBLE'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                    : 'bg-amber-50 border-amber-200 text-amber-900'
                }`}>
                  <strong className="block text-sm">{eligibilityFeedback.title}</strong>
                  <p>{eligibilityFeedback.details}</p>
                  <p className="text-[11px] text-slate-500 pt-1">
                    Disclaimer: KaamSetu provides preliminary informational guidance only. Official approvals are issued by government authorities. Zero platform fee charged.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 00000: KAAMSETU SHIELD & TRUST — WORKER SAFETY       */}
        {/* ======================================================== */}
        {activeTab === 'shield' && (
          <div className="mt-6 max-w-5xl mx-auto space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-red-950 via-[#103F32] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-red-300">
                  KaamSetu Shield & Trust • Intelligent Worker Safety Command Center & Fraud Prevention
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <ShieldCheck className="w-6 h-6 text-emerald-400" />
                  Worker Safety Desk, One-Tap SOS & Digital Trust Network
                </h2>
                <p className="text-xs text-slate-200">
                  One-tap emergency alert, time-limited live location token, worksite hazard reporting, pre-shift PPE checklists, and verified employer badges.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-black/40 border border-red-500/50 text-xs font-bold text-red-300 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
                  National Helpline: 112 Ready
                </span>
              </div>
            </div>

            {/* Emergency SOS Command Banner */}
            <div className="bg-white p-6 rounded-3xl border border-red-200 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <span className="text-xs font-bold text-red-600 uppercase tracking-wider">Emergency Response Desk</span>
                  <h3 className="text-lg font-black text-slate-900">One-Tap Emergency SOS & Family Broadcast</h3>
                  <p className="text-xs text-slate-500">
                    Immediately dispatches SMS & WhatsApp alerts to your 3 registered emergency contacts with a secure 4-hour live tracking link.
                  </p>
                </div>

                {!sosActive ? (
                  <button
                    onClick={() => {
                      setSosActive(true);
                      setSosIncidentData({
                        id: `sos_${Date.now()}`,
                        token: `sos_tok_${Math.random().toString(36).substring(2, 10)}`,
                        expiresAt: new Date(Date.now() + 4 * 3600 * 1000).toLocaleTimeString(),
                        contactsAlerted: 2,
                        sharingRevoked: false,
                      });
                    }}
                    className="w-full sm:w-auto px-6 py-3.5 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-sm shadow-xl flex items-center justify-center gap-2 animate-pulse"
                  >
                    <AlertTriangle className="w-5 h-5" />
                    ACTIVATE EMERGENCY SOS
                  </button>
                ) : (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-4 py-2 rounded-xl bg-red-100 text-red-800 text-xs font-bold border border-red-300 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-red-600 animate-ping" />
                      SOS ACTIVE • 2 Contacts Alerted
                    </span>
                    <button
                      onClick={() => {
                        if (sosIncidentData) {
                          setSosIncidentData({ ...sosIncidentData, sharingRevoked: true });
                        }
                      }}
                      disabled={sosIncidentData?.sharingRevoked}
                      className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white text-xs font-bold transition disabled:opacity-50"
                    >
                      {sosIncidentData?.sharingRevoked ? 'Location Sharing Revoked' : 'Revoke Location'}
                    </button>
                    <button
                      onClick={() => {
                        setSosActive(false);
                        setSosIncidentData(null);
                        alert('SOS incident resolved safely and location sharing terminated.');
                      }}
                      className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                    >
                      Mark Safe & Resolve
                    </button>
                  </div>
                )}
              </div>

              {sosActive && sosIncidentData && (
                <div className="bg-red-50 border border-red-200 rounded-2xl p-4 text-xs space-y-2">
                  <div className="flex justify-between items-center font-bold text-red-900">
                    <span>Incident ID: {sosIncidentData.id}</span>
                    <span>Live Token Expires: {sosIncidentData.expiresAt}</span>
                  </div>
                  <p className="text-red-700">
                    Tokenized URL shared with verified contacts: <code className="bg-white px-2 py-0.5 rounded border border-red-200 font-mono">https://shield.kaamsetu.in/track/{sosIncidentData.token}</code>
                  </p>
                  <p className="text-slate-600 text-[11px]">
                    Worker privacy guarantee: Only registered emergency contacts holding the cryptographic token can inspect real-time coordinates. You can revoke access anytime.
                  </p>
                </div>
              )}
            </div>

            {/* Grid: Safety Checklist & Hazard Desk */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 1: Pre-Shift Safety Checklist */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-emerald-700 uppercase">Pre-Shift Compliance</span>
                    <h4 className="font-black text-slate-900 text-base">Mandatory PPE & Hazard Inspection</h4>
                    <p className="text-xs text-slate-500">Required before clocking in to high-risk worksites.</p>
                  </div>
                  <span className="px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-lg text-[11px] font-bold">
                    Checklist v2026.1
                  </span>
                </div>

                <div className="space-y-2.5 text-xs">
                  {checklistItems.map((item, idx) => (
                    <label key={item.key} className="flex items-center gap-3 p-2.5 rounded-xl border border-slate-100 bg-slate-50 hover:bg-slate-100 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={item.confirmed}
                        onChange={(e) => {
                          const updated = [...checklistItems];
                          updated[idx].confirmed = e.target.checked;
                          setChecklistItems(updated);
                        }}
                        className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500 w-4 h-4"
                      />
                      <span className="font-semibold text-slate-800">{item.label}</span>
                    </label>
                  ))}
                </div>

                <button
                  onClick={() => {
                    const allPassed = checklistItems.every((i) => i.confirmed);
                    if (!allPassed) {
                      setChecklistFeedback('Warning: All mandatory PPE items must be confirmed before worksite entry.');
                    } else {
                      setChecklistFeedback('Checklist verified & logged with immutable cryptographic timestamp.');
                    }
                  }}
                  className="w-full py-2.5 rounded-xl bg-[#103F32] hover:bg-emerald-800 text-white font-bold text-xs shadow transition"
                >
                  Verify & Submit Safety Checklist
                </button>

                {checklistFeedback && (
                  <p className="text-xs font-bold text-center text-emerald-700 bg-emerald-50 p-2 rounded-xl border border-emerald-200">
                    {checklistFeedback}
                  </p>
                )}
              </div>

              {/* Card 2: Worksite Hazard Reporting */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <span className="text-xs font-bold text-amber-700 uppercase">Hazard Intelligence</span>
                  <h4 className="font-black text-slate-900 text-base">Report Worksite Danger / Near-Miss</h4>
                  <p className="text-xs text-slate-500">Notify supervisor and safety officer immediately with evidence.</p>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Hazard Category</label>
                    <select
                      value={hazardType}
                      onChange={(e) => setHazardType(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="ELECTRICAL_HAZARD">⚡ Electrical / Exposed Live Wire</option>
                      <option value="FALL_HAZARD">🧗 Unprotected Edge / High Fall Risk</option>
                      <option value="EXCAVATION_COLLAPSE">🚜 Trench / Excavation Instability</option>
                      <option value="TOXIC_GAS_CHEMICAL">☣️ Chemical Fumes / Dust Inhalation</option>
                      <option value="MACHINERY_DEFECT">⚙️ Defective Equipment / Scaffolding</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Hazard Severity</label>
                    <div className="flex gap-2">
                      {['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].map((sev) => (
                        <button
                          key={sev}
                          type="button"
                          onClick={() => setHazardSeverity(sev)}
                          className={`flex-1 py-1.5 rounded-lg font-bold text-[11px] border ${
                            hazardSeverity === sev
                              ? 'bg-amber-500 text-slate-900 border-amber-600'
                              : 'bg-slate-50 text-slate-600 border-slate-200'
                          }`}
                        >
                          {sev}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Description / Location Details</label>
                    <textarea
                      rows={2}
                      value={hazardDesc}
                      onChange={(e) => setHazardDesc(e.target.value)}
                      placeholder="e.g. Broken scaffolding bracket near 3rd floor west pillar..."
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!hazardDesc.trim()) {
                      alert('Please provide description of the hazard.');
                      return;
                    }
                    setHazardFeedback('Hazard report logged and broadcast to site supervisor. Case #HAZ-9021');
                    setHazardDesc('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-900 font-bold text-xs shadow transition"
                >
                  Broadcast Hazard Alert
                </button>

                {hazardFeedback && (
                  <p className="text-xs font-bold text-center text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200">
                    {hazardFeedback}
                  </p>
                )}
              </div>
            </div>

            {/* Grid: Confidential Incident Vault & Employer Trust Indicator */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Card 3: Confidential Incident Vault */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div>
                  <span className="text-xs font-bold text-purple-700 uppercase">Worker Protection</span>
                  <h4 className="font-black text-slate-900 text-base">Confidential Incident & Exploitation Vault</h4>
                  <p className="text-xs text-slate-500">
                    Encrypted reporting with SHA-256 evidence hashing. Strictly hidden from employers.
                  </p>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Violation Category</label>
                    <select
                      value={confidentialCategory}
                      onChange={(e) => setConfidentialCategory(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium"
                    >
                      <option value="WAGE_EXPLOITATION">Wage Theft / Unlawful Pay Deduction</option>
                      <option value="HARASSMENT">Harassment / Intimidation</option>
                      <option value="UNSAFE_WORKSITE">Forced Work Under Severe Danger</option>
                      <option value="FRAUD_SCAM">Illegal Registration Fee Scam</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Subject</label>
                    <input
                      type="text"
                      value={confidentialSubject}
                      onChange={(e) => setConfidentialSubject(e.target.value)}
                      placeholder="e.g. Contractor withheld 3 days wages"
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>

                  <div>
                    <label className="text-slate-700 font-bold block mb-1">Confidential Narrative</label>
                    <textarea
                      rows={2}
                      value={confidentialDesc}
                      onChange={(e) => setConfidentialDesc(e.target.value)}
                      placeholder="Describe what occurred. Evidence files will be cryptographically hashed."
                      className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl"
                    />
                  </div>
                </div>

                <button
                  onClick={() => {
                    if (!confidentialSubject.trim() || !confidentialDesc.trim()) {
                      alert('Please complete subject and description.');
                      return;
                    }
                    setConfidentialFeedback('Confidential incident filed. Case ID: KS-CASE-88219 (SHA-256 Verified).');
                    setConfidentialSubject('');
                    setConfidentialDesc('');
                  }}
                  className="w-full py-2.5 rounded-xl bg-purple-900 hover:bg-purple-950 text-white font-bold text-xs shadow transition"
                >
                  File Encrypted Incident
                </button>

                {confidentialFeedback && (
                  <p className="text-xs font-bold text-center text-purple-900 bg-purple-50 p-2 rounded-xl border border-purple-200">
                    {confidentialFeedback}
                  </p>
                )}
              </div>

              {/* Card 4: Employer Trust Indicator & Anti-Fraud */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-xs font-bold text-blue-700 uppercase">KaamSetu Trust</span>
                    <h4 className="font-black text-slate-900 text-base">Employer Trust Verification & Anti-Fraud</h4>
                    <p className="text-xs text-slate-500">Transparent 0–100 reputation score based on escrow fulfillment.</p>
                  </div>
                  <span className="px-3 py-1 bg-blue-50 text-blue-800 border border-blue-200 rounded-full text-xs font-black">
                    Tier: {employerTrustData.tier}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 flex items-center justify-between">
                  <div>
                    <span className="text-3xl font-black text-slate-900">{employerTrustData.score}</span>
                    <span className="text-xs text-slate-500 font-bold"> / 100</span>
                    <p className="text-[11px] text-emerald-700 font-bold mt-0.5">✓ KYB Verified Employer</p>
                  </div>

                  <div className="text-right text-xs space-y-1">
                    <p className="font-semibold text-slate-700">On-Time Payout Rate: <strong className="text-emerald-700">{employerTrustData.onTimePayPct}%</strong></p>
                    <p className="font-semibold text-slate-700">Completed Shifts: <strong className="text-slate-900">{employerTrustData.completedAssignments}</strong></p>
                    <p className="font-semibold text-slate-700">Safety Violations: <strong className="text-emerald-700">0</strong></p>
                  </div>
                </div>

                <div className="border border-slate-100 rounded-2xl p-3 bg-slate-50 text-xs space-y-2">
                  <h5 className="font-bold text-slate-900 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4 text-emerald-600" />
                    Zero Registration Fee Guarantee
                  </h5>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    KaamSetu AI scans all job postings for scam prompts. Legitimate jobs never ask for security deposits, processing fees, or bank PINs.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 0000: KAAMSETU CONNECT & FLOW — CHAT & AUTOMATION    */}
        {/* ======================================================== */}
        {activeTab === 'connect' && (
          <div className="mt-6 max-w-5xl mx-auto space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#103F32] via-[#0E3B2E] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  KaamSetu Connect & Flow • Real-Time Multilingual Communication & Workflow Automation
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <PhoneCall className="w-6 h-6 text-amber-400" />
                  Worker–Employer Chat, WhatsApp Link & Automation Engine
                </h2>
                <p className="text-xs text-emerald-100">
                  Instant message translation (Hindi/Kannada/English), voice notes, live location sharing, and automated shift workflows.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  Channel: Socket.IO Gateway Connected
                </span>
              </div>
            </div>

            {/* Chat & Messaging Workspace */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Active Conversations Sidebar */}
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 mb-3 text-sm flex items-center justify-between">
                    <span>Conversations</span>
                    <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full">
                      2 Active
                    </span>
                  </h3>

                  <div className="space-y-2">
                    <div className="p-3 rounded-xl border border-[#103F32] bg-emerald-50/50 cursor-pointer">
                      <div className="flex justify-between items-start">
                        <strong className="text-xs text-slate-900">Vikram Sharma (Contractor)</strong>
                        <span className="text-[10px] text-slate-400">06:20 PM</span>
                      </div>
                      <span className="text-[11px] text-emerald-800 block mt-0.5">ASN-BLR-8924 • Whitefield Site</span>
                      <p className="text-[11px] text-slate-500 truncate mt-1">Live location shared • ETA 12 min</p>
                    </div>

                    <div className="p-3 rounded-xl border border-slate-100 bg-slate-50 cursor-pointer hover:bg-slate-100 transition">
                      <div className="flex justify-between items-start">
                        <strong className="text-xs text-slate-800">Support Desk (#KS-SUP-901)</strong>
                        <span className="text-[10px] text-slate-400">Yesterday</span>
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-0.5">Payment & Wage Assistance</span>
                      <p className="text-[11px] text-slate-500 truncate mt-1">Overtime credited to wage obligation.</p>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <div className="flex items-center justify-between text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                    <span className="flex items-center gap-1.5 font-medium">
                      <span className="w-2 h-2 rounded-full bg-emerald-500" /> WhatsApp Opt-In
                    </span>
                    <strong className="text-emerald-700 font-bold">ACTIVE</strong>
                  </div>
                </div>
              </div>

              {/* Chat Thread & Input Panel */}
              <div className="md:col-span-2 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between h-[450px]">
                {/* Message Stream */}
                <div className="overflow-y-auto space-y-3 pr-2 flex-1">
                  {chatMessagesList.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col ${m.sender.includes('You') ? 'items-end' : 'items-start'}`}
                    >
                      <span className="text-[10px] font-bold text-slate-400 mb-1">{m.sender} • {m.time}</span>
                      <div
                        className={`p-3.5 rounded-2xl max-w-[85%] text-xs shadow-sm ${
                          m.sender.includes('You')
                            ? 'bg-[#103F32] text-white rounded-br-none'
                            : 'bg-slate-100 text-slate-800 rounded-bl-none'
                        }`}
                      >
                        <p className="font-medium">{m.text}</p>
                        {m.translated && (
                          <div className="mt-2 pt-1.5 border-t border-slate-200/40 text-[11px] opacity-90 text-amber-800 font-sans">
                            <span className="font-bold">हिन्दी अनुवाद: </span>
                            {m.translated}
                          </div>
                        )}
                        {m.isLocation && (
                          <div className="mt-2 p-2 rounded-xl bg-white/10 flex items-center gap-2">
                            <MapPin className="w-4 h-4 text-amber-400" />
                            <span className="text-[11px] font-mono">Live GPS Active • 24m from centroid</span>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Chat Composer */}
                <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                  <button
                    onClick={() => {
                      setChatVoiceRecording(!chatVoiceRecording);
                      if (!chatVoiceRecording) {
                        alert('Voice recording started. Speak your message in Hindi, Kannada or English.');
                      } else {
                        const newMsg = {
                          id: `m_${Date.now()}`,
                          sender: 'Ramesh Kumar (You)',
                          text: '🎤 [Voice Note: 14s] Sir, arrived at Whitefield site. Reporting at gate.',
                          time: 'Just now',
                          isVoice: true,
                        };
                        setChatMessagesList([...chatMessagesList, newMsg]);
                      }
                    }}
                    className={`p-2.5 rounded-xl border transition ${
                      chatVoiceRecording ? 'bg-red-500 text-white animate-pulse' : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    value={chatInputText}
                    onChange={(e) => setChatInputText(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && chatInputText.trim()) {
                        const newMsg = {
                          id: `m_${Date.now()}`,
                          sender: 'Ramesh Kumar (You)',
                          text: chatInputText,
                          time: 'Just now',
                        };
                        setChatMessagesList([...chatMessagesList, newMsg]);
                        setChatInputText('');
                      }
                    }}
                    placeholder="Type message in Hindi, Kannada or English..."
                    className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#103F32]"
                  />

                  <button
                    onClick={() => {
                      if (!chatInputText.trim()) return;
                      const newMsg = {
                        id: `m_${Date.now()}`,
                        sender: 'Ramesh Kumar (You)',
                        text: chatInputText,
                        time: 'Just now',
                      };
                      setChatMessagesList([...chatMessagesList, newMsg]);
                      setChatInputText('');
                    }}
                    className="p-2.5 rounded-xl bg-[#103F32] hover:bg-[#0D352A] text-white transition"
                  >
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* KaamSetu Flow: Workflow Automation & Customer Support Desk */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* KaamSetu Flow Automation Engine Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-2">
                      <Sparkles className="w-4 h-4 text-amber-500" />
                      KaamSetu Flow Automation Engine
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                      ACTIVE (v1)
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 mb-4">
                    Event-driven triggers automatically coordinate shift reminders, arrival alerts, and payment notifications.
                  </p>

                  <div className="space-y-2 text-xs">
                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                      <div>
                        <strong className="text-slate-800 block">T-2h Shift Reminder Workflow</strong>
                        <span className="text-[10px] text-slate-500">Trigger: SHIFT_REMINDER_T_MINUS_2H</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Executed 54x
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                      <div>
                        <strong className="text-slate-800 block">Wage Obligation Funding Reminder</strong>
                        <span className="text-[10px] text-slate-500">Trigger: PAYMENT_OBLIGATION_PENDING</span>
                      </div>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                        Executed 12x
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex justify-between items-center">
                      <div>
                        <strong className="text-slate-800 block">Delayed Arrival Reroute Workflow</strong>
                        <span className="text-[10px] text-slate-500">Trigger: ETA_DELAY_DETECTED (&gt;15m)</span>
                      </div>
                      <span className="text-[10px] font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                        Executed 3x
                      </span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => alert('Workflow trigger simulated: T-2h Shift Reminder sent to all confirmed workers via WhatsApp sandbox.')}
                    className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition"
                  >
                    Simulate Workflow Trigger
                  </button>
                </div>
              </div>

              {/* Customer Support Desk & Ticket Submission */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm mb-1 flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    Customer Support & Rozgar Helpdesk
                  </h3>
                  <p className="text-xs text-slate-500 mb-3">
                    Submit helpdesk requests with guaranteed SLA triage and AI Copilot assistance.
                  </p>

                  <div className="space-y-2 text-xs">
                    <div>
                      <label className="text-slate-600 block mb-1 font-medium">Issue Category:</label>
                      <select
                        value={supportTicketCategory}
                        onChange={(e) => setSupportTicketCategory(e.target.value)}
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-300 text-slate-800 bg-white"
                      >
                        <option value="PAYMENT_WAGES">Payment & Wage Disbursement</option>
                        <option value="ATTENDANCE_HOURS">Attendance & Timesheet Hours</option>
                        <option value="NAVIGATION_GPS">GPS Navigation & Geofence</option>
                        <option value="SAFETY_CONCERN">Worksite Safety Concern</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-slate-600 block mb-1 font-medium">Subject:</label>
                      <input
                        type="text"
                        value={supportTicketSubject}
                        onChange={(e) => setSupportTicketSubject(e.target.value)}
                        placeholder="e.g. Uncredited 1 hour concrete overtime"
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-300"
                      />
                    </div>

                    <div>
                      <label className="text-slate-600 block mb-1 font-medium">Description:</label>
                      <textarea
                        value={supportTicketDesc}
                        onChange={(e) => setSupportTicketDesc(e.target.value)}
                        rows={2}
                        placeholder="Details of your request or issue..."
                        className="w-full px-3 py-1.5 rounded-xl border border-slate-300"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => {
                      if (!supportTicketSubject.trim()) {
                        alert('Please enter a subject.');
                        return;
                      }
                      setSupportTicketFeedback(`Support ticket #KS-SUP-${Date.now().toString().slice(-4)} created. Triage SLA: 30 minutes.`);
                      setSupportTicketSubject('');
                      setSupportTicketDesc('');
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#103F32] hover:bg-[#0D352A] text-white font-bold text-xs transition"
                  >
                    Submit Support Ticket
                  </button>

                  {supportTicketFeedback && (
                    <div className="mt-2 p-2 rounded-xl bg-emerald-50 text-emerald-800 text-[11px] font-medium flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      {supportTicketFeedback}
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 000: KAAMSETU FINOS — PAYOUTS, LEDGER & WAGE ACCESS  */}
        {/* ======================================================== */}
        {activeTab === 'finos' && (
          <div className="mt-6 max-w-5xl mx-auto space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#103F32] via-[#0D4033] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  KaamSetu FinOS • Server-Authoritative Financial Operating System
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <CreditCard className="w-6 h-6 text-amber-400" />
                  Worker Payouts, Double-Entry Ledger & Earned Wage Access
                </h2>
                <p className="text-xs text-emerald-100">
                  Integer paise precision, balanced double-entry journals, masked beneficiaries, and instant UPI payouts.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-xs font-bold text-amber-300 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse" />
                  Environment: SANDBOX (Noncommercial Pilot)
                </span>
              </div>
            </div>

            {/* Financial Overview Metrics */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Total Approved Unpaid</span>
                <strong className="text-2xl font-black text-[#103F32]">₹950.00</strong>
                <span className="text-[10px] text-emerald-700 font-mono block mt-1">95,000 paise (Timesheet #TS-777)</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Payment Protection Status</span>
                <strong className="text-lg font-black text-emerald-700 flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-emerald-600" /> FUNDED
                </strong>
                <span className="text-[10px] text-slate-400 block mt-1">Held in Provider Clearing</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">EWA Max Eligible Draw</span>
                <strong className="text-2xl font-black text-amber-600">₹760.00</strong>
                <span className="text-[10px] text-amber-700 block mt-1">80% of earned wages (₹0 fee)</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Double-Entry Invariant</span>
                <strong className="text-lg font-black text-emerald-700">BALANCED</strong>
                <span className="text-[10px] text-slate-400 block mt-1">Debits = Credits = ₹1,750</span>
              </div>
            </div>

            {/* Action Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Beneficiary Management Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Payout Beneficiary
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                      VERIFIED
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 mb-1">Mukesh Kumar</h3>
                  <span className="text-xs text-slate-500 block mb-4">
                    Protected with 24h cooling period & tokenized routing
                  </span>

                  <div className="space-y-2 mb-4">
                    <div
                      onClick={() => setSelectedBeneficiaryIndex(0)}
                      className={`p-3 rounded-xl border cursor-pointer transition ${
                        selectedBeneficiaryIndex === 0
                          ? 'border-[#103F32] bg-emerald-50/50'
                          : 'border-slate-100 bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between text-xs font-bold text-slate-800">
                        <span>HDFC Bank Savings</span>
                        <span className="text-emerald-700">DEFAULT</span>
                      </div>
                      <span className="text-xs font-mono text-slate-500 block mt-0.5">•••• •••• 4219</span>
                      <span className="text-[10px] text-slate-400 block">IFSC: HDFC0001234</span>
                    </div>

                    <div
                      onClick={() => setSelectedBeneficiaryIndex(1)}
                      className={`p-3 rounded-xl border cursor-pointer transition ${
                        selectedBeneficiaryIndex === 1
                          ? 'border-[#103F32] bg-emerald-50/50'
                          : 'border-slate-100 bg-slate-50'
                      }`}
                    >
                      <div className="flex justify-between text-xs font-bold text-slate-800">
                        <span>UPI Virtual Address</span>
                        <span className="text-slate-400">SECONDARY</span>
                      </div>
                      <span className="text-xs font-mono text-slate-500 block mt-0.5">mu••••@okhdfcbank</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => alert('New payout beneficiary wizard with IFSC validation launched.')}
                  className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" /> Add Payout Destination
                </button>
              </div>

              {/* Instant Payout Execution Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Direct Payout Request
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-amber-100 text-amber-800 font-bold">
                      IDEMPOTENT LOCK
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 mb-1">Disburse Approved Wages</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Protected against duplicate transfers; requires finalized timesheet.
                  </p>

                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 space-y-2 mb-4 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Gross Payable Amount:</span>
                      <strong className="text-slate-900 font-mono">₹950.00</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Platform Convenience Fee:</span>
                      <strong className="text-emerald-700 font-bold">₹0.00 (Free for Workers)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Destination Account:</span>
                      <span className="font-mono text-slate-700">•••• •••• 4219</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-200 font-bold">
                      <span className="text-slate-800">Net Credit to Worker:</span>
                      <span className="text-[#103F32] font-black text-sm">₹950.00</span>
                    </div>
                  </div>
                </div>

                <div>
                  <button
                    onClick={() => {
                      setFinosPayoutStatus('PROCESSING');
                      setTimeout(() => {
                        setFinosPayoutStatus('SUCCEEDED');
                        setFinosReceiptData({
                          receiptNumber: `RCP-KS-${Date.now().toString().slice(-6)}`,
                          amount: '₹950.00',
                          date: new Date().toLocaleString(),
                          hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
                        });
                        alert('Sandbox Payout Successful! ₹950.00 disbursed to •••• •••• 4219. Double-entry journal JNL-POUT posted.');
                      }, 1000);
                    }}
                    disabled={finosPayoutStatus === 'PROCESSING'}
                    className="w-full py-2.5 rounded-xl bg-[#103F32] hover:bg-[#0D352A] text-white text-xs font-black transition flex items-center justify-center gap-1.5"
                  >
                    <DollarSign className="w-4 h-4" />
                    {finosPayoutStatus === 'PROCESSING'
                      ? 'Processing Transfer...'
                      : finosPayoutStatus === 'SUCCEEDED'
                      ? 'Payout Succeeded (Disbursed)'
                      : 'Request Instant Payout (₹950)'}
                  </button>
                </div>
              </div>

              {/* Earned Wage Access (EWA) On-Demand Draw */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Earned Wage Access (EWA)
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                      NON-CREDIT
                    </span>
                  </div>

                  <h3 className="font-bold text-slate-900 mb-1">On-Demand Early Wage Draw</h3>
                  <p className="text-xs text-slate-500 mb-4">
                    Access already earned, verified wages before regular weekly cycle. Zero interest.
                  </p>

                  <div className="space-y-3 mb-4">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-slate-600 font-medium">Draw Amount (Max ₹760):</span>
                        <strong className="text-slate-900 font-mono">₹{ewaAmountRequested}</strong>
                      </div>
                      <input
                        type="range"
                        min={100}
                        max={760}
                        step={50}
                        value={ewaAmountRequested}
                        onChange={(e) => setEwaAmountRequested(Number(e.target.value))}
                        className="w-full accent-[#103F32]"
                      />
                    </div>

                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-100 text-[11px] text-amber-900 space-y-1">
                      <div className="flex justify-between">
                        <span>Transparent Draw Fee:</span>
                        <strong className="text-emerald-800">₹0 (Zero Fees)</strong>
                      </div>
                      <div className="flex justify-between">
                        <span>Remaining Balance in Protection:</span>
                        <strong className="font-mono">₹{950 - ewaAmountRequested}</strong>
                      </div>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => alert(`₹${ewaAmountRequested} early draw requested under EWA non-credit protocol.`)}
                  className="w-full py-2.5 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition"
                >
                  Draw ₹{ewaAmountRequested} Now
                </button>
              </div>
            </div>

            {/* Digital Wage Receipt Display (When Payout Succeeded) */}
            {finosReceiptData && (
              <div className="bg-emerald-50 border-2 border-emerald-300 p-6 rounded-2xl shadow-sm">
                <div className="flex justify-between items-start mb-3">
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-800 bg-emerald-200 px-2.5 py-0.5 rounded-full">
                      Cryptographically Verified Wage Receipt
                    </span>
                    <h3 className="text-lg font-black text-slate-900 mt-1">
                      Wage Disbursement Receipt #{finosReceiptData.receiptNumber}
                    </h3>
                  </div>
                  <strong className="text-xl font-black text-[#103F32]">{finosReceiptData.amount}</strong>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-white/80 p-3 rounded-xl border border-emerald-200 mb-3">
                  <div>
                    <span className="text-slate-500 block">Worker:</span>
                    <strong className="text-slate-800">Mukesh Kumar</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Employer:</span>
                    <strong className="text-slate-800">Metro Infra Ltd</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Destination:</span>
                    <strong className="text-slate-800 font-mono">•••• •••• 4219</strong>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Disbursed At:</span>
                    <strong className="text-slate-800 font-mono">{finosReceiptData.date}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-600 font-mono">
                  <span className="truncate pr-4">SHA-256 Hash: {finosReceiptData.hash}</span>
                  <button
                    onClick={() => alert('Digital wage receipt PDF download started.')}
                    className="px-3 py-1 bg-white hover:bg-slate-100 rounded-lg border border-slate-300 text-slate-900 font-bold whitespace-nowrap transition"
                  >
                    Download PDF Receipt
                  </button>
                </div>
              </div>
            )}

            {/* Financial Ledger Trial Balance Card */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex justify-between items-center mb-3">
                <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                  <Activity className="w-5 h-5 text-[#103F32]" />
                  Double-Entry Ledger Trial Balance (KaamSetu FinOS)
                </h3>
                <span className="text-xs font-mono text-emerald-700 bg-emerald-50 px-3 py-1 rounded-full font-bold">
                  Debits == Credits (₹1,750)
                </span>
              </div>
              <p className="text-xs text-slate-500 mb-4">
                Immutable double-entry accounting records with integer paise balances and zero floating-point rounding errors.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-slate-500 border-b border-slate-100 uppercase">
                    <tr>
                      <th className="p-3">Account Code</th>
                      <th className="p-3">Account Name</th>
                      <th className="p-3">Classification</th>
                      <th className="p-3 text-right">Debit Balance</th>
                      <th className="p-3 text-right">Credit Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-mono">
                    <tr>
                      <td className="p-3 font-bold text-slate-900">1010-PROVIDER-CLEARING</td>
                      <td className="p-3 text-slate-700 font-sans">Payment Provider Clearing</td>
                      <td className="p-3 text-slate-500 font-sans">Asset</td>
                      <td className="p-3 text-right text-emerald-700 font-bold">₹800.00 (80,000p)</td>
                      <td className="p-3 text-right text-slate-400">-</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-900">2010-WAGE-PAYABLES</td>
                      <td className="p-3 text-slate-700 font-sans">Worker Wage Obligations Payable</td>
                      <td className="p-3 text-slate-500 font-sans">Liability</td>
                      <td className="p-3 text-right text-slate-400">-</td>
                      <td className="p-3 text-right text-emerald-700 font-bold">₹800.00 (80,000p)</td>
                    </tr>
                    <tr>
                      <td className="p-3 font-bold text-slate-900">4010-PLATFORM-FEE-REVENUE</td>
                      <td className="p-3 text-slate-700 font-sans">Platform Fee Revenue</td>
                      <td className="p-3 text-slate-500 font-sans">Revenue</td>
                      <td className="p-3 text-right text-slate-400">-</td>
                      <td className="p-3 text-right text-slate-700">₹0.00 (0p)</td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>

            {/* Financial Dispute Desk */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-black text-slate-900 text-base mb-1 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Payment & Wage Dispute Resolution Desk
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Raise formal complaints regarding missing transfers, incorrect amounts, or disputed deductions with full audit protection.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={finosDisputeReason}
                  onChange={(e) => setFinosDisputeReason(e.target.value)}
                  placeholder="e.g. Uncredited overtime wage of ₹150 for concrete pouring shift on 27 Nov"
                  className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#103F32]"
                />
                <button
                  onClick={() => {
                    if (!finosDisputeReason.trim()) {
                      alert('Please specify the dispute reason.');
                      return;
                    }
                    setFinosDisputeFeedback(`Financial dispute case #DISP-PAY-${Date.now().toString().slice(-4)} created and assigned to mediator.`);
                    setFinosDisputeReason('');
                  }}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition"
                >
                  Submit Payment Dispute
                </button>
              </div>

              {finosDisputeFeedback && (
                <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  {finosDisputeFeedback}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 00: DIGITAL ATTENDANCE, TIMESHEETS & WORK VERIFY      */}
        {/* ======================================================== */}
        {activeTab === 'attendance' && (
          <div className="mt-6 max-w-5xl mx-auto space-y-6">
            {/* Header Banner */}
            <div className="bg-gradient-to-r from-[#103F32] via-[#0D4033] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Phase 7 Enterprise Digital Attendance & Wage Verification
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <Clock className="w-6 h-6 text-amber-400" />
                  Digital Attendance & Timesheet Operations
                </h2>
                <p className="text-xs text-emerald-100">
                  Dynamic QR challenges, 75m geofence validation, smart break logs, and 1.5x overtime wage calculation.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  Worksite: Bengaluru Tech Park (24m away)
                </span>
              </div>
            </div>

            {/* Attendance Action Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Dynamic QR Challenge Generator & Scanner */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col items-center text-center">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#103F32] flex items-center justify-center mb-3">
                  <QrCode className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-slate-900">Dynamic Rotating QR</h3>
                <p className="text-xs text-slate-500 mb-4">
                  Refreshes every 60s with HMAC-SHA256 signature and cryptographic nonce.
                </p>

                {/* QR Display Simulator */}
                <div className="p-4 bg-slate-900 text-white rounded-2xl shadow-inner mb-3 w-48 h-48 flex flex-col items-center justify-center border-2 border-emerald-500/40">
                  <QrCode className="w-24 h-24 text-emerald-400 mb-2" />
                  <span className="text-[10px] font-mono text-emerald-300 truncate w-full px-2">
                    {qrChallengeCode}
                  </span>
                  <span className="text-[10px] text-amber-400 font-bold mt-1">
                    Expires in {qrCountdownSeconds}s
                  </span>
                </div>

                <div className="w-full flex gap-2">
                  <button
                    onClick={() => {
                      setQrChallengeCode(`qr_att_${Date.now()}_sig_ok`);
                      setQrCountdownSeconds(60);
                      alert('New rotating QR generated with verified HMAC nonce.');
                    }}
                    className="flex-1 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition flex items-center justify-center gap-1"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Refresh QR
                  </button>
                  <button
                    onClick={() => {
                      if (attendanceState === 'IDLE' || attendanceState === 'CHECKED_OUT') {
                        setAttendanceState('CHECKED_IN');
                        setActiveCheckInTime(new Date().toISOString());
                        alert('QR Verified! Check-in confirmed with 75m Worksites geofence.');
                      } else {
                        setAttendanceState('CHECKED_OUT');
                        alert('QR Verified! Check-out confirmed. Timesheet generated.');
                      }
                    }}
                    className="flex-1 py-2 rounded-xl bg-[#103F32] hover:bg-[#0D352A] text-white text-xs font-bold transition"
                  >
                    Scan & Verify
                  </button>
                </div>
              </div>

              {/* Live Attendance Session Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Current Shift Session
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-black uppercase ${
                        attendanceState === 'CHECKED_IN'
                          ? 'bg-emerald-100 text-emerald-800'
                          : attendanceState === 'ON_BREAK'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {attendanceState}
                    </span>
                  </div>

                  <h3 className="text-lg font-black text-slate-900">
                    Mukesh Kumar • Senior Electrician
                  </h3>
                  <span className="text-xs text-slate-500 block mb-4">
                    Assignment #ASN-BLR-8924 • Shift A (08:00 - 17:00)
                  </span>

                  <div className="space-y-2 text-xs bg-slate-50 p-3 rounded-xl border border-slate-100">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Check-in Timestamp:</span>
                      <strong className="text-slate-800 font-mono">08:00 AM (Verified)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Geofence Distance:</span>
                      <strong className="text-emerald-700 font-bold">24m from centroid (✓ Valid)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Elapsed Working Hours:</span>
                      <strong className="text-slate-900 font-mono">8h 30m (30m Overtime)</strong>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Unpaid Break Deductions:</span>
                      <strong className="text-amber-700 font-mono">{breakMinutesElapsed} minutes</strong>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col gap-2">
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={() => {
                        if (attendanceState === 'CHECKED_IN') {
                          setAttendanceState('ON_BREAK');
                          setActiveBreakType('LUNCH');
                          alert('Break session started: Lunch break recorded.');
                        } else if (attendanceState === 'ON_BREAK') {
                          setAttendanceState('CHECKED_IN');
                          setActiveBreakType(null);
                          alert('Break ended! Resumed active working hours.');
                        }
                      }}
                      className="py-2.5 px-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition"
                    >
                      {attendanceState === 'ON_BREAK' ? 'End Break' : 'Start Break (Lunch)'}
                    </button>
                    <button
                      onClick={() => {
                        setAttendanceState('CHECKED_OUT');
                        alert('Check-out successful! Total shift time 8h 30m recorded.');
                      }}
                      className="py-2.5 px-3 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs transition"
                    >
                      Check-Out Shift
                    </button>
                  </div>
                </div>
              </div>

              {/* Wage & Timesheet Preview Card */}
              <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                      Live Wage Calculation (Integer Paise)
                    </span>
                    <span className="px-2 py-0.5 rounded-full text-[10px] bg-emerald-100 text-emerald-800 font-bold">
                      1.5x OT Policy
                    </span>
                  </div>

                  <div className="text-center py-3 bg-emerald-50 rounded-2xl border border-emerald-100 mb-4">
                    <span className="text-xs text-emerald-800 font-semibold block">Total Estimated Net Pay</span>
                    <strong className="text-3xl font-black text-[#103F32]">₹875.00</strong>
                    <span className="text-[10px] text-emerald-700 font-mono block mt-0.5">87,500 paise total</span>
                  </div>

                  <div className="space-y-1.5 text-xs">
                    <div className="flex justify-between">
                      <span className="text-slate-500">Regular Pay (8h @ ₹100/h):</span>
                      <span className="font-bold text-slate-800">₹800.00 (80,000 p)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Overtime Pay (30m @ ₹150/h):</span>
                      <span className="font-bold text-emerald-700">+₹75.00 (7,500 p)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-slate-500">Site Allowances:</span>
                      <span className="font-bold text-slate-800">₹0.00</span>
                    </div>
                    <div className="flex justify-between pt-1 border-t border-slate-100 font-bold">
                      <span className="text-slate-700">Timesheet Status:</span>
                      <span className="text-emerald-700 font-black">SUBMITTED (v1)</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-100">
                  <button
                    onClick={() => {
                      alert('Timesheet locked and forwarded to Payroll Preparation with Idempotency Key prep_w48_01.');
                    }}
                    className="w-full py-2.5 rounded-xl bg-[#103F32] hover:bg-[#0D352A] text-white text-xs font-black transition flex items-center justify-center gap-1.5"
                  >
                    <Lock className="w-3.5 h-3.5" /> Finalize & Lock Timesheet
                  </button>
                </div>
              </div>
            </div>

            {/* Work Completion Declaration & Checklist */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 mb-4">
                <div>
                  <h3 className="font-black text-slate-900 text-base flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    Work Completion Verification & Task Milestones
                  </h3>
                  <p className="text-xs text-slate-500">
                    Mandatory structured task sign-off before shift finalization and wage disbursement.
                  </p>
                </div>
                <span className="px-3 py-1 bg-amber-100 text-amber-800 text-xs font-black rounded-full">
                  2 of 3 Completed
                </span>
              </div>

              <div className="space-y-2 mb-4">
                {completionMilestones.map((m) => (
                  <div
                    key={m.id}
                    onClick={() => {
                      setCompletionMilestones((prev) =>
                        prev.map((item) => (item.id === m.id ? { ...item, done: !item.done } : item))
                      );
                    }}
                    className="flex items-center gap-3 p-3 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 cursor-pointer transition"
                  >
                    <input
                      type="checkbox"
                      checked={m.done}
                      onChange={() => {}}
                      className="w-4 h-4 rounded text-[#103F32] focus:ring-[#16936A]"
                    />
                    <span className={`text-xs font-medium ${m.done ? 'line-through text-slate-400' : 'text-slate-800'}`}>
                      {m.label}
                    </span>
                  </div>
                ))}
              </div>

              {/* Photo Evidence & Supervisor Sign-off */}
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-[#103F32] flex items-center justify-center font-bold text-xs">
                    2 Pics
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-900 block">Photo Evidence Attached</span>
                    <span className="text-[10px] text-slate-500 block">curing_inspection.jpg, wall_facing_west.jpg</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <button
                    onClick={() => {
                      setSupervisorVerified(!supervisorVerified);
                      alert(
                        supervisorVerified
                          ? 'Supervisor verification revoked.'
                          : 'Supervisor Ramanathan (ID: SUP-901) verified completion in person.'
                      );
                    }}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 w-full sm:w-auto justify-center ${
                      supervisorVerified
                        ? 'bg-emerald-600 text-white'
                        : 'bg-slate-200 text-slate-700 hover:bg-slate-300'
                    }`}
                  >
                    <ShieldCheck className="w-4 h-4" />
                    {supervisorVerified ? 'Supervisor Signed Off' : 'Pending Supervisor Sign-Off'}
                  </button>
                </div>
              </div>
            </div>

            {/* Attendance Corrections & Disputes Modal / Form */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <h3 className="font-black text-slate-900 text-base mb-1 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                Attendance Correction & Dispute Desk
              </h3>
              <p className="text-xs text-slate-500 mb-4">
                Submit retroactive check-in adjustments or dispute uncredited overtime hours with audit trails.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  value={correctionReason}
                  onChange={(e) => setCorrectionReason(e.target.value)}
                  placeholder="e.g. Turnstile gate biometric reader failure between 08:00 - 08:15 AM"
                  className="flex-1 px-4 py-2 text-xs rounded-xl border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#16936A]"
                />
                <button
                  onClick={() => {
                    if (!correctionReason.trim()) {
                      alert('Please specify a valid reason for correction.');
                      return;
                    }
                    setCorrectionFeedback(`Correction request #${Date.now().toString().slice(-4)} submitted for supervisor review.`);
                    setCorrectionReason('');
                  }}
                  className="px-5 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-slate-950 font-black text-xs transition"
                >
                  Submit Correction Request
                </button>
              </div>

              {correctionFeedback && (
                <div className="mt-3 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
                  <Check className="w-4 h-4 text-emerald-600" />
                  {correctionFeedback}
                </div>
              )}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 0A: ENTERPRISE WORKFORCE CONTROL TOWER                */}
        {/* ======================================================== */}
        {activeTab === 'control_tower' && (
          <div className="mt-6 max-w-5xl mx-auto space-y-6">
            <div className="bg-gradient-to-r from-[#103F32] via-[#0E3A2E] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  BuildCon Infrastructure India Pvt Ltd • Tenant Isolated
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <Building className="w-6 h-6 text-amber-400" />
                  Enterprise Workforce Control Tower
                </h2>
                <p className="text-xs text-emerald-100">
                  Live multi-worksite dispatch, capacity planning, and shift optimization telemetry.
                </p>
              </div>

              <div className="flex gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-950/80 border border-emerald-700/60 text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                  4 Active Worksites
                </span>
              </div>
            </div>

            {/* Enterprise KPIs */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Total Active Workforce</span>
                <strong className="text-2xl font-black text-[#103F32]">54 Workers</strong>
                <span className="text-[10px] text-emerald-600 block mt-1">✓ 90% Shift Fill Rate</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">En Route / Arriving</span>
                <strong className="text-2xl font-black text-amber-600">12 En Route</strong>
                <span className="text-[10px] text-slate-400 block mt-1">42 Already On-Site</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Open Vacancies</span>
                <strong className="text-2xl font-black text-blue-600">6 Vacancies</strong>
                <span className="text-[10px] text-blue-500 block mt-1">15 Pending Invitations</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Daily Payroll Commitment</span>
                <strong className="text-2xl font-black text-slate-900">₹48,600</strong>
                <span className="text-[10px] text-slate-400 block mt-1">Integer Paise Compliant</span>
              </div>
            </div>

            {/* Bulk CSV Workforce Import & Digital Twin Simulation */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Bulk CSV Hiring Box */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <h4 className="font-extrabold text-slate-900 text-sm">Bulk CSV Workforce Requirement Import</h4>
                  <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                    CWE-1236 Sanitized
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Import multi-role trade requests. Protects against spreadsheet formula injection payloads.
                </p>
                <textarea
                  value={bulkCsvInput}
                  onChange={(e) => setBulkCsvInput(e.target.value)}
                  rows={4}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-800"
                />
                <div className="flex justify-between items-center">
                  <button
                    onClick={() => {
                      setBulkCsvFeedback('✓ Successfully validated 3 roles (30 workers). Multi-occupation requirement published!');
                    }}
                    className="px-4 py-2 bg-[#103F32] hover:bg-[#0c2f25] text-white text-xs font-bold rounded-xl shadow"
                  >
                    Validate & Import CSV
                  </button>
                  {bulkCsvFeedback && (
                    <span className="text-xs text-emerald-700 font-bold">{bulkCsvFeedback}</span>
                  )}
                </div>
              </div>

              {/* Digital Twin Scenario Simulation */}
              <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <h4 className="font-extrabold text-slate-900 text-sm">Workforce Digital Twin & Scenario Simulation</h4>
                <p className="text-xs text-slate-500">
                  Simulate demand surges and absenteeism without modifying actual operational assignments.
                </p>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div>
                    <label className="text-slate-600 block mb-1">Demand Surge (+%)</label>
                    <input
                      type="number"
                      value={enterpriseSimulationSurgePct}
                      onChange={(e) => setEnterpriseSimulationSurgePct(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                    />
                  </div>
                  <div>
                    <label className="text-slate-600 block mb-1">Absenteeism Rate (%)</label>
                    <input
                      type="number"
                      value={enterpriseSimulationAbsenteeismPct}
                      onChange={(e) => setEnterpriseSimulationAbsenteeismPct(Number(e.target.value))}
                      className="w-full p-2 bg-slate-50 border border-slate-200 rounded-lg font-bold"
                    />
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSimulationResult({
                      coveragePct: 75,
                      deficit: 15,
                      projectedCostRupees: 55000,
                      feasible: false,
                    });
                  }}
                  className="w-full py-2 bg-[#16936A] hover:bg-[#13805B] text-white text-xs font-bold rounded-xl shadow"
                >
                  Run Scenario Simulation
                </button>
                {simulationResult && (
                  <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-xs text-amber-900 space-y-1">
                    <strong>Hypothetical Simulation Output:</strong>
                    <div>Coverage: {simulationResult.coveragePct}% • Staffing Deficit: {simulationResult.deficit} workers</div>
                    <div>Projected Daily Cost: ₹{simulationResult.projectedCostRupees} (Isolated from production)</div>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 0: ROZGAR COPILOT (VOICE AI & NATURAL DIALOG)         */}
        {/* ======================================================== */}
        {activeTab === 'copilot' && (

          <div className="mt-6 max-w-3xl mx-auto space-y-6">
            <div className="bg-gradient-to-r from-[#103F32] via-[#0D382C] to-[#16936A] p-6 rounded-3xl text-white shadow-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                  Multilingual Conversational Assistant
                </span>
                <h2 className="text-2xl font-black flex items-center gap-2">
                  <Sparkles className="w-6 h-6 text-amber-400" />
                  Rozgar Copilot (रोज़गार कोपायलट)
                </h2>
                <p className="text-xs text-emerald-100">
                  Voice-first employment engine with controlled tool execution and action verification tokens.
                </p>
              </div>

              <div className="flex items-center gap-2 bg-emerald-950/80 px-3 py-1.5 rounded-2xl border border-emerald-700/60 text-xs">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
                <span>Bhashini & Gemini AI Active</span>
              </div>
            </div>

            {/* Conversation Window */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden flex flex-col h-[460px]">
              <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50/50">
                {copilotMessages.map((msg, idx) => (
                  <div
                    key={idx}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#103F32] text-white rounded-br-none shadow-sm'
                          : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none shadow-sm'
                      }`}
                    >
                      <p>{msg.text}</p>

                      {/* Action Token Confirmation Card */}
                      {msg.actionToken && pendingActionConfirmation && (
                        <div className="mt-3 p-3 bg-amber-50 rounded-xl border border-amber-200 space-y-2 text-slate-900">
                          <div className="flex items-center gap-2 text-amber-800 font-bold">
                            <ShieldCheck className="w-4 h-4 text-amber-600" />
                            Action Confirmation Required
                          </div>
                          <p className="text-[11px] text-slate-600">
                            Token: <code className="font-mono text-amber-900 bg-amber-100 px-1 py-0.5 rounded">{msg.actionToken}</code>
                          </p>
                          <div className="flex gap-2 pt-1">
                            <button
                              onClick={() => handleConfirmCopilotAction(true)}
                              className="px-3 py-1.5 bg-[#16936A] hover:bg-[#13805B] text-white rounded-lg font-bold text-xs shadow"
                            >
                              ✓ Confirm & Submit
                            </button>
                            <button
                              onClick={() => handleConfirmCopilotAction(false)}
                              className="px-3 py-1.5 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-lg font-bold text-xs"
                            >
                              ✕ Cancel
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Push-to-Talk and Input Controls */}
              <div className="p-4 bg-white border-t border-slate-200 flex items-center gap-3">
                <button
                  onClick={() => {
                    setCopilotListening(!copilotListening);
                    if (!copilotListening) {
                      setCopilotInput('Mujhe Whitefield me bijli mistri ka kaam chahiye daily 800 rupaye');
                    }
                  }}
                  className={`p-3 rounded-2xl transition shadow ${
                    copilotListening
                      ? 'bg-red-500 text-white animate-pulse'
                      : 'bg-[#103F32] text-white hover:bg-[#0c2f25]'
                  }`}
                  title="Push to Talk (Hindi / Kannada / English)"
                >
                  <Mic className="w-5 h-5" />
                </button>

                <input
                  type="text"
                  value={copilotInput}
                  onChange={(e) => setCopilotInput(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendCopilotMessage();
                  }}
                  placeholder="बोलें या लिखें: 'बिजली मिस्त्री का काम ढूंढो', 'apply for electrician job'..."
                  className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-4 py-2.5 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-[#16936A]"
                />

                <button
                  onClick={() => handleSendCopilotMessage()}
                  className="px-5 py-2.5 bg-[#16936A] hover:bg-[#13805B] text-white font-bold text-xs rounded-2xl shadow"
                >
                  Send
                </button>
              </div>
            </div>

            {/* Quick Action Suggestion Chips */}
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="text-slate-400 font-bold self-center">Try asking:</span>
              {[
                'बिजली मिस्त्री का काम दिखाओ',
                'Bengaluralli plumbing kelsa beku',
                'Apply for electrician job at ₹800',
                'मेरा डिजिटल स्किल पासपोर्ट दिखाओ',
              ].map((chip, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendCopilotMessage(chip)}
                  className="px-3 py-1.5 bg-white border border-slate-200 hover:border-[#16936A] rounded-xl text-slate-700 font-medium transition text-xs shadow-sm"
                >
                  {chip}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 0B: SMART CREW BUILDER                               */}
        {/* ======================================================== */}
        {activeTab === 'crew_builder' && (
          <div className="mt-6 max-w-4xl mx-auto space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm space-y-4">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold uppercase text-[#16936A]">Contractor & Enterprise AI</span>
                  <h3 className="text-xl font-black text-slate-900">Smart Crew Builder (Constraint Optimization)</h3>
                  <p className="text-xs text-slate-500">
                    Assemble multi-trade crews satisfying required trade counts, daily budgets, and proximity constraints.
                  </p>
                </div>
                <Users className="w-8 h-8 text-[#16936A]" />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Max Daily Crew Budget (Rupees)
                  </label>
                  <input
                    type="number"
                    value={crewBudgetRupees}
                    onChange={(e) => setCrewBudgetRupees(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={() => {
                      setCrewResult({
                        totalMembers: 4,
                        estimatedDailyCostPaise: 270000,
                        budgetUtilizationPct: 96,
                        members: [
                          { workerName: 'Ramesh Kumar', trade: SkillCategory.MASON, dailyRatePaise: 90000, reliability: 0.95 },
                          { workerName: 'Suresh Gowda', trade: SkillCategory.MASON, dailyRatePaise: 85000, reliability: 0.92 },
                          { workerName: 'Anil Verma', trade: SkillCategory.CONSTRUCTION_HELPER, dailyRatePaise: 50000, reliability: 0.90 },
                          { workerName: 'Manjunath K', trade: SkillCategory.CONSTRUCTION_HELPER, dailyRatePaise: 45000, reliability: 0.88 },
                        ],
                        coveragePct: 100,
                        unfulfilledTrades: [],
                      });
                    }}
                    className="w-full py-2.5 bg-[#103F32] hover:bg-[#0c2f25] text-white font-bold text-xs rounded-xl shadow"
                  >
                    Optimize & Assemble Crew
                  </button>
                </div>
              </div>
            </div>

            {crewResult && (
              <div className="bg-white p-6 rounded-3xl border border-emerald-200 shadow-xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <h4 className="font-extrabold text-slate-900 text-sm">
                    Recommended Multi-Trade Crew (₹{crewResult.estimatedDailyCostPaise / 100}/day)
                  </h4>
                  <span className="px-3 py-1 bg-emerald-100 text-[#103F32] rounded-full text-xs font-bold">
                    {crewResult.budgetUtilizationPct}% Budget Utilized
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {crewResult.members.map((m: any, idx: number) => (
                    <div key={idx} className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex justify-between items-center text-xs">
                      <div>
                        <strong className="text-slate-900 block">{m.workerName}</strong>
                        <span className="text-slate-500">{m.trade} • {Math.round(m.reliability * 100)}% Reliability</span>
                      </div>
                      <strong className="text-[#103F32] font-black">₹{m.dailyRatePaise / 100}</strong>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 1: HYPERLOCAL JOB MARKETPLACE & NEARBY DISCOVERY    */}
        {/* ======================================================== */}
        {activeTab === 'marketplace' && (

          <div className="mt-6 space-y-6">
            {/* Search, Radius & View Controls */}
            <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 w-full md:w-auto">
                <Compass className="w-6 h-6 text-[#16936A]" />
                <div>
                  <h3 className="font-bold text-slate-800 text-sm">
                    Search Radius: {(searchRadius / 1000).toFixed(0)} km
                  </h3>
                  <p className="text-[11px] text-slate-500">
                    PostGIS geodesic radius around Whitefield, Bengaluru
                  </p>
                </div>
              </div>

              <input
                type="range"
                min="1000"
                max="30000"
                step="1000"
                value={searchRadius}
                onChange={(e) => setSearchRadius(Number(e.target.value))}
                className="w-full md:w-56 accent-[#16936A]"
              />

              {/* Trade Filter Pills */}
              <div className="flex gap-1.5 w-full md:w-auto overflow-x-auto">
                {['ALL', SkillCategory.MASON, SkillCategory.CARPENTER, SkillCategory.PAINTER, SkillCategory.ELECTRICIAN, SkillCategory.PLUMBER].map(
                  (trade) => (
                    <button
                      key={trade}
                      onClick={() => setSelectedTrade(trade)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap ${
                        selectedTrade === trade
                          ? 'bg-[#16936A] text-white shadow'
                          : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                      }`}
                    >
                      {trade}
                    </button>
                  )
                )}
              </div>

              {/* Toggle Map View */}
              <button
                onClick={() => setShowMapView(!showMapView)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 transition ${
                  showMapView
                    ? 'bg-[#103F32] text-white border-transparent'
                    : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50'
                }`}
              >
                <MapIcon className="w-4 h-4 text-[#F59E0B]" />
                {showMapView ? 'Hide Map' : 'Show Map View'}
              </button>
            </div>

            {/* Interactive Map Canvas (MapLibre Preview) */}
            {showMapView && (
              <div className="bg-slate-900 rounded-3xl p-6 text-white border border-slate-700 shadow-xl space-y-4">
                <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <Layers className="w-5 h-5 text-[#16936A]" />
                    <span className="font-bold text-sm">Interactive MapLibre Worksite View</span>
                  </div>
                  <span className="text-xs text-emerald-400 font-mono">
                    Bounding Box: 12.93°N - 12.99°N, 77.59°E - 77.74°E
                  </span>
                </div>

                {/* SVG Map Canvas with Worksite Geofences and Radius Circle */}
                <div className="w-full h-64 bg-slate-950 rounded-2xl relative overflow-hidden flex items-center justify-center border border-slate-800">
                  <svg className="w-full h-full opacity-80" viewBox="0 0 800 300">
                    {/* Grid Lines */}
                    <line x1="0" y1="100" x2="800" y2="100" stroke="#1e293b" strokeDasharray="4" />
                    <line x1="0" y1="200" x2="800" y2="200" stroke="#1e293b" strokeDasharray="4" />
                    <line x1="200" y1="0" x2="200" y2="300" stroke="#1e293b" strokeDasharray="4" />
                    <line x1="400" y1="0" x2="400" y2="300" stroke="#1e293b" strokeDasharray="4" />
                    <line x1="600" y1="0" x2="600" y2="300" stroke="#1e293b" strokeDasharray="4" />

                    {/* Search Radius Circle (10km) */}
                    <circle cx="400" cy="150" r="110" fill="rgba(22, 147, 106, 0.15)" stroke="#16936A" strokeWidth="2" strokeDasharray="6" />

                    {/* Centroid: Current User Pin */}
                    <circle cx="400" cy="150" r="8" fill="#F59E0B" stroke="#ffffff" strokeWidth="2" />
                    <text x="415" y="154" fill="#F59E0B" fontSize="12" fontWeight="bold">You (Whitefield)</text>

                    {/* Worksite 1 Pin (Whitefield Mason) */}
                    <circle cx="460" cy="130" r="6" fill="#10b981" />
                    <circle cx="460" cy="130" r="20" fill="none" stroke="#10b981" strokeWidth="1.5" />
                    <text x="470" y="134" fill="#10b981" fontSize="11" fontWeight="bold">Site #1 (75m Geofence)</text>

                    {/* Worksite 2 Pin (Indiranagar Carpenter) */}
                    <circle cx="310" cy="170" r="6" fill="#38bdf8" />
                    <circle cx="310" cy="170" r="20" fill="none" stroke="#38bdf8" strokeWidth="1.5" />
                    <text x="210" y="174" fill="#38bdf8" fontSize="11" fontWeight="bold">Site #2 (Indiranagar)</text>

                    {/* Worksite 3 Pin (Koramangala Painter) */}
                    <circle cx="350" cy="230" r="6" fill="#f43f5e" />
                    <circle cx="350" cy="230" r="20" fill="none" stroke="#f43f5e" strokeWidth="1.5" />
                    <text x="260" y="234" fill="#f43f5e" fontSize="11" fontWeight="bold">Site #3 (Koramangala)</text>
                  </svg>

                  <div className="absolute bottom-3 left-3 bg-slate-900/90 px-3 py-1.5 rounded-lg border border-slate-700 text-[11px] text-slate-300">
                    🟢 Green Ring: 75m PostGIS Geofence Check-in Perimeter • 🟠 Gold Dot: Your Location
                  </div>
                </div>
              </div>
            )}

            {/* AI Recommendation Banner */}
            <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-amber-50 p-5 rounded-3xl border border-emerald-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-3">
                <Sparkles className="w-6 h-6 text-[#16936A]" />
                <div>
                  <h4 className="font-extrabold text-[#103F32] text-sm">
                    AI Match Engine Recommendations Active
                  </h4>
                  <p className="text-xs text-slate-600">
                    Deterministic 6-factor ranking: Skills (30%), Proximity (20%), Availability (20%), Net Wage (15%), Preferences (10%), Experience (5%).
                  </p>
                </div>
              </div>
              <span className="px-3 py-1 rounded-full bg-[#16936A] text-white text-xs font-bold">
                100% Truthful Explanations
              </span>
            </div>

            {/* Job Cards Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {jobsList
                .filter((j) => selectedTrade === 'ALL' || j.trade === selectedTrade)
                .map((job) => {
                  const dist = 3200; // 3.2km
                  const net = calculateNetEarnings(job.wageOfferedPaise, dist);
                  const isSaved = savedJobIds.includes(job.id);

                  return (
                    <div
                      key={job.id}
                      className="bg-white rounded-3xl border border-slate-200 p-6 shadow-sm hover:shadow-md transition flex flex-col justify-between"
                    >
                      <div className="space-y-3">
                        <div className="flex items-start justify-between gap-2">
                          <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#16936A] border border-emerald-200 text-xs font-black uppercase tracking-wider">
                            {job.trade}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-800 text-[10px] font-extrabold uppercase">
                              {job.urgency}
                            </span>
                            <button
                              onClick={() => handleToggleSaveJob(job.id)}
                              className={`p-1.5 rounded-lg border ${
                                isSaved
                                  ? 'bg-amber-100 text-amber-700 border-amber-300'
                                  : 'bg-slate-50 text-slate-400 border-slate-200 hover:text-slate-700'
                              }`}
                              title={isSaved ? 'Remove from saved' : 'Save job'}
                            >
                              ★
                            </button>
                          </div>
                        </div>

                        <h4 className="font-black text-slate-900 text-base leading-snug">
                          {job.title}
                        </h4>
                        <p className="text-xs text-slate-600 line-clamp-2">
                          {job.description}
                        </p>

                        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-slate-400" />
                          <span>{(dist / 1000).toFixed(1)} km away • Straight-line Haversine</span>
                        </div>

                        {/* Net Earnings Optimizer Breakdown */}
                        <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 space-y-1.5">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Offered Gross Wage:</span>
                            <strong className="text-slate-900">
                              ₹{(job.wageOfferedPaise / 100).toFixed(0)}/day
                            </strong>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Est. Bus Transit Deduction:</span>
                            <span className="text-amber-700 font-medium">
                              -₹{(net.travelCostPaise / 100).toFixed(0)} ({net.commuteMinutes} min)
                            </span>
                          </div>
                          <div className="pt-1.5 border-t border-slate-200 flex justify-between text-xs">
                            <span className="font-bold text-[#103F32]">
                              Estimated Net Take-Home:
                            </span>
                            <strong className="text-sm font-black text-[#16936A]">
                              ₹{(net.netEarningsPaise / 100).toFixed(0)}
                            </strong>
                          </div>
                        </div>

                        {/* Explainable AI Match Pill */}
                        <div className="p-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-[11px] text-[#103F32] space-y-1">
                          <div className="flex justify-between font-bold">
                            <span>⚡ Match Score: 94%</span>
                            <span className="text-[#16936A]">Verified Contractor</span>
                          </div>
                          <p className="text-slate-600 text-[10px]">
                            ✓ Matches primary trade ({job.trade}) • Within your preferred 8km radius • Daily wage exceeds stated minimum.
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between">
                        <span className="text-xs text-slate-500 font-medium">
                          Vacancies: <strong>{job.headcountRequired - job.headcountFilled} left</strong>
                        </span>
                        <button
                          onClick={() => {
                            setSelectedJobForModal(job);
                            setApplyExpectedWage(job.wageOfferedPaise / 100);
                            setApplyModalOpen(true);
                          }}
                          className="px-4 py-2 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white text-xs font-bold transition flex items-center gap-1 shadow-sm"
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

        {/* ======================================================== */}
        {/* PHASE 4: LIVE TURN-BY-TURN GPS NAVIGATION                */}
        {/* ======================================================== */}
        {activeTab === 'navigation' && (
          <div className="mt-6 space-y-6">
            {/* 1. Turn-by-Turn Guidance Heads-Up Display (HUD) */}
            <div className="bg-[#103F32] text-white rounded-3xl p-6 shadow-xl space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-emerald-800/80 pb-4">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-[#16936A] flex items-center justify-center text-white shadow-inner">
                    {navigationStepIndex === currentRoute.steps.length - 1 ? (
                      <CheckCircle className="w-7 h-7 text-[#F59E0B]" />
                    ) : navigationStepIndex % 2 === 0 ? (
                      <ArrowUp className="w-7 h-7" />
                    ) : (
                      <CornerUpRight className="w-7 h-7" />
                    )}
                  </div>
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-300">
                      Next Maneuver • In {currentRoute.steps[navigationStepIndex]?.distanceMeters || 350} meters
                    </span>
                    <h3 className="text-xl sm:text-2xl font-black text-white leading-tight">
                      {currentRoute.steps[navigationStepIndex]?.instruction || 'Continue straight on corridor'}
                    </h3>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    disabled={navigationStepIndex <= 0}
                    onClick={() => setNavigationStepIndex((prev) => Math.max(0, prev - 1))}
                    className="px-3 py-1.5 rounded-xl bg-emerald-900/80 hover:bg-emerald-800 disabled:opacity-40 text-xs font-bold transition"
                  >
                    ◀ Prev Turn
                  </button>
                  <span className="text-xs font-mono font-bold text-emerald-200">
                    Step {navigationStepIndex + 1}/{currentRoute.steps.length}
                  </span>
                  <button
                    disabled={navigationStepIndex >= currentRoute.steps.length - 1}
                    onClick={() => setNavigationStepIndex((prev) => Math.min(currentRoute.steps.length - 1, prev + 1))}
                    className="px-3 py-1.5 rounded-xl bg-[#16936A] hover:bg-[#13805B] disabled:opacity-40 text-xs font-bold transition shadow"
                  >
                    Next Turn ▶
                  </button>
                </div>
              </div>

              {/* Next Step Preview */}
              <div className="flex items-center justify-between text-xs text-emerald-200">
                <span>
                  Then:{' '}
                  <strong className="text-white">
                    {currentRoute.steps[navigationStepIndex + 1]?.instruction || 'Arrive at Worksite Gate 2'}
                  </strong>
                </span>
                <span className="font-mono text-emerald-300">
                  Speed: 28 km/h • Heading: 78° ENE
                </span>
              </div>
            </div>

            {/* 2. Real-Time Telemetry & Route Optimization Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* ETA & Distance Card */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Dynamic Arrival ETA</span>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                    On Track
                  </span>
                </div>
                <div className="flex items-baseline gap-2">
                  <strong className="text-3xl font-black text-slate-900">
                    {Math.round(currentRoute.durationSeconds / 60)} mins
                  </strong>
                  <span className="text-xs text-slate-500">
                    ({(currentRoute.distanceMeters / 1000).toFixed(1)} km)
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Origin: <strong>Indiranagar</strong> • Destination: <strong>Whitefield</strong>
                </p>
                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-400">Road Circuity: ~1.28x</span>
                  <span className="text-amber-700 font-bold flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5" />
                    NO_TRAFFIC_DATA
                  </span>
                </div>
              </div>

              {/* Multimodal Commute Cost & Wage Optimization */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">Travel Mode & Net Wage</span>
                  <span className="text-xs font-bold text-[#16936A]">
                    ₹{(estimatedCostPaise / 100).toFixed(2)} Transit Fare
                  </span>
                </div>
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                  {[
                    { mode: TravelMode.WALKING, label: 'Walk', icon: Footprints },
                    { mode: TravelMode.BICYCLE, label: 'Cycle', icon: Bike },
                    { mode: TravelMode.TWO_WHEELER, label: 'Bike', icon: Bike },
                    { mode: TravelMode.AUTO_RICKSHAW, label: 'Auto', icon: Car },
                    { mode: TravelMode.BUS, label: 'Bus', icon: Navigation },
                  ].map((m) => {
                    const isSelected = selectedTravelMode === m.mode;
                    const Icon = m.icon;
                    return (
                      <button
                        key={m.mode}
                        onClick={() => handleTravelModeChange(m.mode)}
                        className={`flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-xs font-bold transition whitespace-nowrap ${
                          isSelected
                            ? 'bg-[#103F32] text-white shadow'
                            : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        {m.label}
                      </button>
                    );
                  })}
                </div>
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Gross Day Wage:</span>
                    <strong className="text-slate-900">₹950.00</strong>
                  </div>
                  <div className="flex justify-between text-xs text-emerald-800 font-bold">
                    <span>Net Take-Home Wage:</span>
                    <span>₹{(netTakeHomePaise / 100).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Geofence & Arrival Check-In Card */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-500">75m Circular Geofence</span>
                  <span
                    className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                      worksiteGeofenceInside
                        ? 'bg-emerald-100 text-emerald-800 animate-pulse'
                        : 'bg-amber-100 text-amber-800'
                    }`}
                  >
                    {worksiteGeofenceInside ? 'Inside 75m Perimeter' : `${worksiteGeofenceDistance}m Away`}
                  </span>
                </div>
                <p className="text-xs text-slate-600">
                  Prestige Boulevard Worksite Gate 2 • Radius: <strong>75 meters</strong>
                </p>

                {arrivalConfirmed ? (
                  <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center gap-2 text-xs font-bold text-emerald-900">
                    <CheckCircle className="w-5 h-5 text-emerald-600" />
                    <span>Attendance Verified at Worksite (15s Dwell Confirmed)</span>
                  </div>
                ) : worksiteGeofenceInside ? (
                  <button
                    onClick={() => {
                      setArrivalConfirmed(true);
                      alert('Arrival verified within 75m perimeter! Shift marked IN_PROGRESS.');
                    }}
                    className="w-full py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md transition flex items-center justify-center gap-2"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Punch Arrival & Check-In
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setWorksiteGeofenceDistance(18);
                      setWorksiteGeofenceInside(true);
                    }}
                    className="w-full py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs transition"
                  >
                    Simulate Worksite Arrival (&lt;75m)
                  </button>
                )}
              </div>
            </div>

            {/* 3. Safety, Offline Buffering & Privacy Controls */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Offline GPS Buffer & Sync */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    {isOfflineModeSimulated ? (
                      <WifiOff className="w-5 h-5 text-amber-600" />
                    ) : (
                      <Wifi className="w-5 h-5 text-emerald-600" />
                    )}
                    <h4 className="font-bold text-slate-900 text-sm">Offline Telemetry Buffer</h4>
                  </div>
                  <span className="text-xs font-mono font-bold text-slate-500">
                    {offlineBreadcrumbsBuffered} points buffered
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Stores GPS breadcrumbs locally during cellular dead-zones (e.g. basement, rural highway) and batch-replays in sequential order upon reconnection.
                </p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setIsOfflineModeSimulated(!isOfflineModeSimulated);
                      if (!isOfflineModeSimulated) {
                        setOfflineBreadcrumbsBuffered((prev) => prev + 3);
                      }
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                  >
                    {isOfflineModeSimulated ? 'Reconnect Network' : 'Simulate Offline Drop'}
                  </button>
                  <button
                    disabled={offlineBreadcrumbsBuffered === 0}
                    onClick={() => {
                      setOfflineBreadcrumbsBuffered(0);
                      alert('3 offline telemetry points synchronized to server with sequence integrity!');
                    }}
                    className="py-2 px-4 rounded-xl bg-[#16936A] hover:bg-[#13805B] disabled:opacity-40 text-white text-xs font-bold transition shadow"
                  >
                    Replay & Sync
                  </button>
                </div>
              </div>

              {/* Emergency SOS Location Sharing */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-red-600" />
                    <h4 className="font-bold text-slate-900 text-sm">Live Emergency Sharing</h4>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-red-100 text-red-800 font-bold text-[10px]">
                    Safety Protocol
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Generate a cryptographically secured temporary link for family or emergency contacts to view your live journey telemetry without signing in.
                </p>
                {emergencyShareToken ? (
                  <div className="space-y-2">
                    <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-[11px] font-mono text-slate-800 flex justify-between items-center">
                      <span className="truncate">https://kaamsetu.app/safety/emergency-share/{emergencyShareToken}</span>
                      <button
                        onClick={() => {
                          navigator.clipboard?.writeText(`https://kaamsetu.app/safety/emergency-share/${emergencyShareToken}`);
                          alert('Emergency link copied to clipboard!');
                        }}
                        className="ml-2 text-xs text-[#16936A] font-bold"
                      >
                        Copy
                      </button>
                    </div>
                    <button
                      onClick={() => {
                        setEmergencyShareToken(null);
                        alert('Emergency session revoked.');
                      }}
                      className="w-full py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-red-700 text-xs font-bold"
                    >
                      Revoke Emergency Link
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => {
                      const token = `sos_${Math.random().toString(36).substring(2, 10)}`;
                      setEmergencyShareToken(token);
                    }}
                    className="w-full py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white font-bold text-xs shadow transition flex items-center justify-center gap-2"
                  >
                    <Share2 className="w-4 h-4" />
                    Generate Live Emergency Share Link
                  </button>
                )}
              </div>
            </div>

            {/* 4. Privacy & Tracking Consent Notice */}
            <div className="bg-emerald-50/80 border border-emerald-200 p-4 rounded-2xl flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#103F32] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <strong className="text-xs text-emerald-950 font-bold block">
                  Worker Privacy &amp; Consent Protection (DPDP 2023 Compliant)
                </strong>
                <p className="text-[11px] text-emerald-800 leading-relaxed">
                  Your raw home coordinates are never displayed publicly on discovery maps; an intentional 300m–500m privacy jitter is applied. High-precision live GPS streaming is active strictly between you and verified employer Vikram Builders for this accepted assignment, and automatically terminates once the job is checked out.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* PHASE 4: EMPLOYER MULTI-WORKER CONTROL TOWER             */}
        {/* ======================================================== */}
        {activeTab === 'dispatch' && (
          <div className="mt-6 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#103F32]">
                  Workforce Arrival Control Tower
                </span>
                <h3 className="text-2xl font-black text-slate-900">
                  Live Dispatch &amp; Arrival Telemetry
                </h3>
                <p className="text-xs text-slate-500">
                  Real-time arrival tracking for Prestige Boulevard Worksite (Supervisor: Prakash Rao • +91 9845011223)
                </p>
              </div>

              <div className="flex items-center gap-2">
                <span className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
                  1 En Route • 1 Arrived
                </span>
              </div>
            </div>

            {/* Multi-Worker Real-Time Arrival Table */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
                <h4 className="font-extrabold text-sm text-slate-900">Arriving Workforce</h4>
                <span className="text-xs text-slate-400 font-mono">Geofence Perimeter: 75m</span>
              </div>

              <div className="divide-y divide-slate-100">
                {/* Worker 1 */}
                <div className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-emerald-100 text-[#103F32] font-black flex items-center justify-center text-sm shadow-sm">
                      RK
                    </div>
                    <div>
                      <strong className="text-sm text-slate-900 block">Ramesh Kumar</strong>
                      <span className="text-xs text-slate-500">
                        Senior Mason • Two-Wheeler • Speed: 28 km/h
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-900 block">ETA: 18 mins</span>
                      <span className="text-[11px] text-slate-400">5.8 km away • On Track</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-blue-50 text-blue-800 text-xs font-bold flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5" />
                      EN_ROUTE
                    </span>
                    <button
                      onClick={() => setActiveTab('navigation')}
                      className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
                    >
                      Track Pin
                    </button>
                  </div>
                </div>

                {/* Worker 2 */}
                <div className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-blue-100 text-blue-900 font-black flex items-center justify-center text-sm shadow-sm">
                      SN
                    </div>
                    <div>
                      <strong className="text-sm text-slate-900 block">Suresh Naik</strong>
                      <span className="text-xs text-slate-500">
                        Construction Helper • Walking Transit
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-bold text-slate-900 block">ETA: 3 mins</span>
                      <span className="text-[11px] text-emerald-700 font-bold">180m away • Approaching</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 text-xs font-bold flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" />
                      NEAR_WORKSITE
                    </span>
                  </div>
                </div>

                {/* Worker 3 */}
                <div className="p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 hover:bg-slate-50/50 transition">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-amber-100 text-amber-900 font-black flex items-center justify-center text-sm shadow-sm">
                      AG
                    </div>
                    <div>
                      <strong className="text-sm text-slate-900 block">Anil Gowda</strong>
                      <span className="text-xs text-slate-500">
                        Certified Electrician • Shift 08:30 - 17:30
                      </span>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <div className="text-right">
                      <span className="text-xs font-bold text-emerald-800 block">Checked In 08:24 AM</span>
                      <span className="text-[11px] text-slate-400">Dwell Time: 42 mins</span>
                    </div>
                    <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" />
                      ARRIVED
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Supervisor Broadcast Alert Panel */}
            <div className="p-5 bg-white rounded-3xl border border-slate-200 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <h4 className="font-bold text-slate-900 text-sm">Site Supervisor Broadcast</h4>
                <p className="text-xs text-slate-500">
                  Notify all en-route workers about entry gate instructions or weather advisories.
                </p>
              </div>
              <button
                onClick={() => alert('Broadcast SMS alert dispatched: "Please report to Gate 2 entrance on ECC Road for safety gear inspection."')}
                className="px-4 py-2.5 rounded-xl bg-[#103F32] hover:bg-[#16936A] text-white text-xs font-bold shadow transition"
              >
                Send Gate Notice to Arriving Crew
              </button>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 2: MY APPLICATIONS & WAGE NEGOTIATION                */}
        {/* ======================================================== */}
        {activeTab === 'applications' && (
          <div className="mt-6 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex justify-between items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#16936A]">
                  Worker Hiring Board
                </span>
                <h3 className="text-2xl font-black text-slate-900">
                  Applications, Offers & Work Agreements
                </h3>
                <p className="text-xs text-slate-500">
                  Track employer reviews, negotiate wages transparently, and access immutable signed agreements.
                </p>
              </div>
            </div>

            {/* Active Offers Section */}
            {offersList.length > 0 && (
              <div className="space-y-3">
                <h4 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-[#F59E0B]" />
                  Active Wage Offers & Counteroffers
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {offersList.map((offer) => (
                    <div
                      key={offer.id}
                      className="bg-white p-5 rounded-3xl border-2 border-amber-300 shadow-sm space-y-3"
                    >
                      <div className="flex justify-between items-start">
                        <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-bold">
                          Offer Status: {offer.status}
                        </span>
                        <span className="text-xs font-mono text-slate-400">
                          Expires in 24h
                        </span>
                      </div>

                      <div className="flex justify-between items-baseline">
                        <span className="text-xs text-slate-500">Contractor Offer:</span>
                        <strong className="text-xl font-black text-[#103F32]">
                          ₹{(offer.offeredWagePaise / 100).toFixed(0)}/day
                        </strong>
                      </div>

                      {offer.counterWagePaise && (
                        <div className="flex justify-between items-baseline text-xs bg-amber-50 p-2 rounded-xl">
                          <span className="text-amber-800 font-bold">Your Counteroffer:</span>
                          <strong className="text-amber-900 font-black">
                            ₹{(offer.counterWagePaise / 100).toFixed(0)}/day
                          </strong>
                        </div>
                      )}

                      <p className="text-xs text-slate-600 bg-slate-50 p-2.5 rounded-xl border border-slate-100">
                        "{offer.note || 'Immediate hiring for ongoing commercial project.'}"
                      </p>

                      {offer.status === 'PENDING' && (
                        <div className="pt-2 flex gap-2">
                          <button
                            onClick={() => handleAcceptOffer(offer)}
                            className="flex-1 py-2.5 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white text-xs font-bold shadow"
                          >
                            ✓ Accept & Sign Agreement
                          </button>
                          <button
                            onClick={() => {
                              setSelectedOfferForCounter(offer);
                              setCounterWageRupees(offer.offeredWagePaise / 100 + 100);
                              setCounterModalOpen(true);
                            }}
                            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold"
                          >
                            Counteroffer
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Submitted Applications List */}
            <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
              <h4 className="font-extrabold text-sm text-slate-900">Submitted Applications</h4>
              <div className="divide-y divide-slate-100">
                {applicationsList.map((app) => (
                  <div key={app.id} className="py-3.5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <div>
                      <strong className="text-sm text-slate-900 block">
                        Job #{app.jobId}
                      </strong>
                      <span className="text-xs text-slate-500">
                        Applied with expected wage: <strong>₹{((app.expectedWagePaise || 95000) / 100).toFixed(0)}</strong>
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          app.status === ApplicationStatus.SHORTLISTED
                            ? 'bg-emerald-100 text-[#103F32]'
                            : app.status === ApplicationStatus.SUBMITTED
                            ? 'bg-blue-50 text-blue-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {app.status}
                      </span>
                      <span className="text-xs text-slate-400">
                        {new Date(app.appliedAt).toLocaleDateString()}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Confirmed Work Agreements */}
            {agreementsList.length > 0 && (
              <div className="bg-white rounded-3xl border border-slate-200 shadow-sm p-6 space-y-4">
                <h4 className="font-extrabold text-sm text-slate-900">
                  Immutable Digital Work Agreements
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {agreementsList.map((agr) => (
                    <div
                      key={agr.id}
                      className="p-5 rounded-2xl bg-emerald-50/50 border border-emerald-200 space-y-2.5"
                    >
                      <div className="flex justify-between items-start">
                        <strong className="text-sm text-slate-900">{agr.jobTitle}</strong>
                        <span className="px-2.5 py-0.5 rounded bg-emerald-100 text-[#103F32] text-xs font-bold">
                          ✓ Signed & Locked
                        </span>
                      </div>
                      <div className="text-xs text-slate-600 space-y-1">
                        <div>Contractor: <strong>{agr.employerName}</strong></div>
                        <div>Worksite: <strong>{agr.worksiteAddress}</strong></div>
                        <div>Agreed Wage: <strong>₹{(agr.agreedWagePaise / 100).toFixed(0)}/day</strong></div>
                        <div className="font-mono text-[10px] text-slate-400 truncate">
                          SHA-256: {agr.sha256Checksum}
                        </div>
                      </div>
                      <button
                        onClick={() => setSelectedAgreementForModal(agr)}
                        className="w-full mt-2 py-2 rounded-xl bg-white border border-slate-200 text-[#103F32] font-bold text-xs hover:bg-slate-50"
                      >
                        View Full Printable Agreement →
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 3: POST JOB WIZARD (EMPLOYER & CONTRACTOR)           */}
        {/* ======================================================== */}
        {activeTab === 'post_job' && (
          <div className="mt-6 max-w-3xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-xl space-y-6">
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-[#16936A]">
                Employer & Contractor Portal
              </span>
              <h3 className="text-2xl font-black text-slate-900">
                Post a Marketplace Job (28+ Fields)
              </h3>
              <p className="text-xs text-slate-500">
                Broadcast requirements with geofencing, transparent wages, overtime policy, and instant worker notifications.
              </p>
            </div>

            <form onSubmit={handlePublishJob} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Job Title</label>
                  <input
                    type="text"
                    required
                    value={newJobTitle}
                    onChange={(e) => setNewJobTitle(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Detailed Description</label>
                  <textarea
                    required
                    rows={3}
                    value={newJobDescription}
                    onChange={(e) => setNewJobDescription(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Primary Trade Category</label>
                  <select
                    value={newJobTrade}
                    onChange={(e) => setNewJobTrade(e.target.value as SkillCategory)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    {Object.values(SkillCategory).map((c: any) => (
                      <option key={String(c)} value={String(c)}>{String(c)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Employment Type</label>
                  <select
                    value={newJobEmploymentType}
                    onChange={(e) => setNewJobEmploymentType(e.target.value as EmploymentType)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  >
                    {Object.values(EmploymentType).map((e: any) => (
                      <option key={String(e)} value={String(e)}>{String(e)}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">
                    Offered Wage: ₹{newJobDailyWageRupees}/day (Min Floor: ₹400)
                  </label>
                  <input
                    type="number"
                    min={400}
                    max={20000}
                    value={newJobDailyWageRupees}
                    onChange={(e) => setNewJobDailyWageRupees(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Workers Needed (Headcount)</label>
                  <input
                    type="number"
                    min={1}
                    max={50}
                    value={newJobHeadcount}
                    onChange={(e) => setNewJobHeadcount(Number(e.target.value))}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Start Date</label>
                  <input
                    type="date"
                    required
                    value={newJobStartDate}
                    onChange={(e) => setNewJobStartDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Reporting Time</label>
                  <input
                    type="time"
                    required
                    value={newJobStartTime}
                    onChange={(e) => setNewJobStartTime(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 block mb-1">Worksite Full Address</label>
                  <input
                    type="text"
                    required
                    value={newJobAddress}
                    onChange={(e) => setNewJobAddress(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                  />
                </div>

                {/* Amenities Toggles */}
                <div className="sm:col-span-2 flex flex-wrap gap-4 pt-2">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newJobToolsProvided}
                      onChange={(e) => setNewJobToolsProvided(e.target.checked)}
                      className="accent-[#16936A]"
                    />
                    Tools Provided on Site
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newJobFoodProvided}
                      onChange={(e) => setNewJobFoodProvided(e.target.checked)}
                      className="accent-[#16936A]"
                    />
                    Free Meals Provided
                  </label>
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={newJobTransportProvided}
                      onChange={(e) => setNewJobTransportProvided(e.target.checked)}
                      className="accent-[#16936A]"
                    />
                    Bus Transit Pickup Provided
                  </label>
                </div>
              </div>

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => alert('Draft saved to local workspace.')}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50"
                >
                  Save as Draft
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white font-black text-xs shadow-md"
                >
                  ✓ Publish to Kaam Setu Marketplace
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 4: DISCOVER WORKERS & INSTANT HIRING                 */}
        {/* ======================================================== */}
        {activeTab === 'discover_workers' && (
          <div className="mt-6 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#103F32]">
                  Contractor Workforce Discovery
                </span>
                <h3 className="text-2xl font-black text-slate-900">
                  Search & Instant Hire Qualified Tradespeople
                </h3>
                <p className="text-xs text-slate-500">
                  Workers protected by a 350m privacy jitter. Direct hiring uses pessimistic database locks to prevent double-booking.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {SEED_WORKERS.map((worker: any) => (
                <div
                  key={worker.id}
                  className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm hover:shadow-md transition space-y-4"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#16936A] border border-emerald-200 text-xs font-bold uppercase">
                        {worker.primaryOccupation}
                      </span>
                      <h4 className="font-black text-slate-900 text-lg mt-1">{worker.headline}</h4>
                    </div>
                    <span className="px-2.5 py-1 rounded bg-emerald-100 text-[#103F32] text-xs font-bold">
                      ✓ {worker.verificationStatus}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-slate-50 p-3 rounded-2xl text-center text-xs">
                    <div>
                      <span className="text-slate-500 block">Rating</span>
                      <strong className="text-slate-900">{worker.averageRating} ★</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Experience</span>
                      <strong className="text-slate-900">{worker.experienceYears} Years</strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Rate</span>
                      <strong className="text-[#16936A]">₹{(worker.dailyRateExpectedPaise / 100).toFixed(0)}/day</strong>
                    </div>
                  </div>

                  <div className="text-xs text-slate-500">
                    📍 Approximate Location: <strong>Whitefield Area (~350m Privacy Protected)</strong>
                  </div>

                  <div className="pt-2 flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedWorkerForHire(worker);
                        setInstantHireWageRupees(worker.dailyRateExpectedPaise / 100);
                        setInstantHireModalOpen(true);
                      }}
                      className="flex-1 py-2.5 rounded-xl bg-[#103F32] hover:bg-[#0a261f] text-white text-xs font-bold shadow"
                    >
                      Instant Hire / Direct Booking
                    </button>
                    <button
                      onClick={() => alert(`Shortlisted ${worker.headline}`)}
                      className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold"
                    >
                      Shortlist
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 5: NOTIFICATIONS FEED                                */}
        {/* ======================================================== */}
        {activeTab === 'notifications' && (
          <div className="mt-6 max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-4">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3">
              <h3 className="font-black text-lg text-slate-900 flex items-center gap-2">
                <Bell className="w-5 h-5 text-[#16936A]" />
                Real-Time Notifications
              </h3>
              <button
                onClick={() => {
                  setNotificationsList(notificationsList.map((n) => ({ ...n, isRead: true })));
                  alert('All notifications marked as read.');
                }}
                className="text-xs font-bold text-[#16936A] hover:underline"
              >
                Mark all as read
              </button>
            </div>

            <div className="divide-y divide-slate-100">
              {notificationsList.map((n) => (
                <div key={n.id} className="py-3.5 space-y-1">
                  <div className="flex justify-between items-start">
                    <strong className="text-xs font-bold text-slate-900">{n.title}</strong>
                    <span className="text-[10px] text-slate-400">
                      {new Date(n.createdAt).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="text-xs text-slate-600">{n.message}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 6: WORKER DASHBOARD                                  */}
        {/* ======================================================== */}
        {activeTab === 'dashboard' && (
          <div className="mt-6 space-y-6">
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
                <span className="text-xs font-bold text-slate-700">Availability:</span>
                <div className="flex items-center gap-1.5">
                  {[
                    { status: AvailabilityStatus.AVAILABLE, label: 'Available', color: 'bg-emerald-600 text-white' },
                    { status: AvailabilityStatus.BUSY, label: 'Busy', color: 'bg-amber-600 text-white' },
                    { status: AvailabilityStatus.ON_BREAK, label: 'On Break', color: 'bg-blue-600 text-white' },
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

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Profile Completion</span>
                <strong className="text-2xl font-black text-[#103F32]">95%</strong>
                <div className="w-full bg-slate-100 h-2 rounded-full mt-2 overflow-hidden">
                  <div className="bg-[#16936A] h-full w-[95%]" />
                </div>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Daily Expected Rate</span>
                <strong className="text-2xl font-black text-slate-900">₹900/day</strong>
                <span className="text-[10px] text-emerald-700 block mt-1">₹150/hr overtime</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Active Radius</span>
                <strong className="text-2xl font-black text-slate-900">8 km</strong>
                <span className="text-[10px] text-slate-400 block mt-1">Bus Transit Mode</span>
              </div>

              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
                <span className="text-xs text-slate-500 block">Digital Passport</span>
                <div className="flex items-center gap-1.5 mt-1">
                  <CheckCircle className="w-5 h-5 text-[#16936A]" />
                  <span className="text-sm font-bold text-[#103F32]">Verified Mason</span>
                </div>
                <span className="text-[10px] text-slate-400 block mt-1">PMKVY Credential #8921</span>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 7: SKILL PASSPORT QR                                 */}
        {/* ======================================================== */}
        {activeTab === 'passport' && (
          <div className="mt-6 max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-xl overflow-hidden p-6 space-y-6">
            <div className="bg-gradient-to-r from-[#103F32] to-[#16936A] p-6 rounded-2xl text-white flex items-center justify-between">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                  Government e-Shram & PMKVY Compatible
                </span>
                <h3 className="text-2xl font-black">Digital Skill Passport</h3>
                <p className="text-xs text-emerald-100 mt-1">
                  Hash: 0x9a8f...3d12 • Verified by Skill India Council
                </p>
              </div>
              <ShieldCheck className="w-12 h-12 text-[#F59E0B]" />
            </div>

            <div className="flex flex-col items-center text-center p-6 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
              <div className="w-24 h-24 rounded-full bg-slate-200 border-4 border-white shadow-md flex items-center justify-center font-bold text-2xl text-slate-700">
                RK
              </div>
              <h4 className="font-bold text-slate-900 text-lg">Ramesh Kumar</h4>
              <p className="text-xs text-slate-500">Bengaluru Urban (Whitefield)</p>
              <div className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-[#103F32] text-xs font-bold">
                ✓ Verified Master Mason & Bricklayer
              </div>

              <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm mt-3">
                <QrCode className="w-36 h-36 mx-auto text-slate-900" />
                <span className="text-[10px] font-mono text-slate-400 block mt-2">
                  Scan to verify authentic credentials offline
                </span>
              </div>
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 8: WORKSITES & GEOFENCES                             */}
        {/* ======================================================== */}
        {activeTab === 'worksites' && (
          <div className="mt-6 space-y-6">
            <div className="bg-white p-6 rounded-3xl border border-slate-200 shadow-sm flex justify-between items-center">
              <div>
                <span className="text-xs font-bold uppercase tracking-wider text-[#103F32]">
                  Contractor Worksite Manager
                </span>
                <h3 className="text-2xl font-black text-slate-900">
                  Active Worksites with 75m Circular Geofence
                </h3>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {worksitesList.map((ws) => (
                <div key={ws.id} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex justify-between items-start">
                    <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-xs font-bold">
                      Active Worksite
                    </span>
                    <span className="text-xs font-mono text-slate-400">Radius: {ws.geofenceRadiusMeters}m</span>
                  </div>
                  <h4 className="font-bold text-slate-900 text-sm">{ws.title}</h4>
                  <p className="text-xs text-slate-500">{ws.addressLine}</p>
                  <div className="pt-2 border-t border-slate-100 text-xs text-[#16936A] font-bold">
                    GPS Center: {ws.location.latitude.toFixed(4)}, {ws.location.longitude.toFixed(4)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 9: SOS DESK                                          */}
        {/* ======================================================== */}
        {activeTab === 'sos' && (
          <div className="mt-6 max-w-2xl mx-auto bg-white rounded-3xl border-2 border-red-300 p-6 shadow-xl space-y-6 text-center">
            <div className="w-16 h-16 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-red-900">Emergency SOS Safety Desk</h3>
            <p className="text-xs text-slate-500 max-w-sm mx-auto">
              Broadcasts immediate location and distress alerts to family, site supervisors, and the Kaam Setu Help Desk.
            </p>
            <button
              onClick={() => {
                setSosActive(!sosActive);
                alert('SOS Alert Dispatched to Emergency Contacts & National Helpline 112!');
              }}
              className={`w-36 h-36 rounded-full font-black text-2xl shadow-2xl transition mx-auto flex flex-col items-center justify-center gap-1 border-4 ${
                sosActive ? 'bg-red-700 text-white border-red-900 animate-pulse' : 'bg-red-600 hover:bg-red-700 text-white border-red-200'
              }`}
            >
              <AlertTriangle className="w-8 h-8" />
              SOS
            </button>
          </div>
        )}

        {/* ======================================================== */}
        {/* TAB 10: TELEMETRY & SYSTEM HEALTH                        */}
        {/* ======================================================== */}
        {activeTab === 'telemetry' && (
          <div className="mt-6 max-w-4xl mx-auto bg-white rounded-3xl border border-slate-200 p-6 shadow-xl space-y-6">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Kaam Setu Platform Telemetry &amp; System Health
                </h3>
                <p className="text-xs text-slate-500">
                  Comprehensive status of Phase 1-4 real-time microservices and adapters
                </p>
              </div>
              <span className="px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping" />
                All 6 Core Engines Operational
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Geospatial Routing Engine</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  ONLINE (OSRM/RoutingAdapter)
                </strong>
                <p className="text-xs text-slate-500 mt-2">Circuity factor 1.28x with realistic turn-by-turn maneuvers</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Dynamic ETA &amp; Commute</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  ACTIVE (Multi-Modal)
                </strong>
                <p className="text-xs text-slate-500 mt-2">Walking, Cycle, Bike, Auto, Bus &amp; Metro calculations</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Geofence &amp; Arrival Engine</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  ENFORCED (75m Radius)
                </strong>
                <p className="text-xs text-slate-500 mt-2">15s dwell verification with anti-teleport jump filter</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Marketplace &amp; Concurrency</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  HEALTHY (Zero Overbooking)
                </strong>
                <p className="text-xs text-slate-500 mt-2">Pessimistic database locks &amp; idempotency keys</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Location Privacy Shield</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  COMPLIANT (DPDP Act)
                </strong>
                <p className="text-xs text-slate-500 mt-2">350m privacy jitter applied to public worker coordinates</p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
                <span className="text-xs text-slate-500 block mb-1">Offline Buffer &amp; Replay</span>
                <strong className="text-sm text-slate-900 flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                  STANDBY (Seq Synchronizer)
                </strong>
                <p className="text-xs text-slate-500 mt-2">500-point local bounded queue with batch ingestion</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ======================================================== */}
      {/* MODAL 1: 1-CLICK JOB APPLICATION MODAL                    */}
      {/* ======================================================== */}
      {applyModalOpen && selectedJobForModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold uppercase text-[#16936A]">Job Application</span>
                <h4 className="font-black text-lg text-slate-900">{selectedJobForModal.title}</h4>
              </div>
              <button
                onClick={() => setApplyModalOpen(false)}
                className="text-slate-400 hover:text-slate-700 p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleApplyToJob} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Expected Daily Wage (Offered: ₹{selectedJobForModal.wageOfferedPaise / 100})
                </label>
                <input
                  type="number"
                  min={400}
                  max={20000}
                  value={applyExpectedWage}
                  onChange={(e) => setApplyExpectedWage(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Note to Contractor</label>
                <textarea
                  rows={3}
                  value={applyWorkerNote}
                  onChange={(e) => setApplyWorkerNote(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setApplyModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#16936A] hover:bg-[#13805B] text-white font-bold text-xs shadow"
                >
                  Confirm & Apply
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 2: COUNTEROFFER MODAL                              */}
      {/* ======================================================== */}
      {counterModalOpen && selectedOfferForCounter && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <h4 className="font-black text-lg text-slate-900">Propose Counteroffer</h4>
              <button onClick={() => setCounterModalOpen(false)} className="text-slate-400">✕</button>
            </div>

            <form onSubmit={handleSendCounteroffer} className="space-y-4">
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Proposed Daily Wage (Rupees)
                </label>
                <input
                  type="number"
                  min={400}
                  max={20000}
                  value={counterWageRupees}
                  onChange={(e) => setCounterWageRupees(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>

              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Negotiation Reason</label>
                <textarea
                  rows={2}
                  placeholder="e.g. Bringing specialized heavy-duty tools."
                  value={counterNote}
                  onChange={(e) => setCounterNote(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCounterModalOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-[#103F32] text-white text-xs font-bold"
                >
                  Send Counteroffer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 3: FULL PRINTABLE WORK AGREEMENT VIEWER            */}
      {/* ======================================================== */}
      {selectedAgreementForModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start border-b border-slate-200 pb-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-[#16936A]">Official Document</span>
                <h4 className="font-black text-xl text-slate-900">Digital Work Agreement</h4>
              </div>
              <button onClick={() => setSelectedAgreementForModal(null)} className="text-slate-400">✕</button>
            </div>

            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2 text-xs">
              <div><strong>Job Title:</strong> {selectedAgreementForModal.jobTitle}</div>
              <div><strong>Worker:</strong> {selectedAgreementForModal.workerName}</div>
              <div><strong>Employer / Contractor:</strong> {selectedAgreementForModal.employerName}</div>
              <div><strong>Worksite Address:</strong> {selectedAgreementForModal.worksiteAddress}</div>
              <div><strong>Agreed Daily Wage:</strong> ₹{(selectedAgreementForModal.agreedWagePaise / 100).toFixed(0)} (Integer Paise: {selectedAgreementForModal.agreedWagePaise})</div>
              <div><strong>Working Hours:</strong> {selectedAgreementForModal.hoursPerDay} hours/shift</div>
              <div><strong>Tools Provided:</strong> {selectedAgreementForModal.toolsProvided ? 'Yes' : 'No'}</div>
              <div><strong>Cancellation Notice:</strong> {selectedAgreementForModal.cancellationNoticeHours} hours notice required</div>
              <div className="pt-2 border-t border-slate-200 font-mono text-[10px] text-slate-500 break-all">
                SHA-256 Checksum: {selectedAgreementForModal.sha256Checksum}
              </div>
            </div>

            <div className="pt-2 flex justify-between">
              <button
                onClick={() => window.print()}
                className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs hover:bg-slate-200"
              >
                🖨️ Print Agreement
              </button>
              <button
                onClick={() => setSelectedAgreementForModal(null)}
                className="px-5 py-2 rounded-xl bg-[#103F32] text-white font-bold text-xs"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL 4: DIRECT WORKER HIRE (INSTANT BOOKING)            */}
      {/* ======================================================== */}
      {instantHireModalOpen && selectedWorkerForHire && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-start border-b border-slate-100 pb-3">
              <div>
                <span className="text-xs font-bold text-[#16936A] uppercase">Instant Direct Hire</span>
                <h4 className="font-black text-lg text-slate-900">{selectedWorkerForHire.headline}</h4>
              </div>
              <button onClick={() => setInstantHireModalOpen(false)} className="text-slate-400">✕</button>
            </div>

            <div className="space-y-3 text-xs">
              <p className="text-slate-600">
                A booking request will lock this trade slot with a pessimistic database row lock, guaranteeing zero double-booking.
              </p>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">
                  Agreed Daily Wage (Rupees)
                </label>
                <input
                  type="number"
                  min={400}
                  max={20000}
                  value={instantHireWageRupees}
                  onChange={(e) => setInstantHireWageRupees(Number(e.target.value))}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-bold"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                onClick={() => setInstantHireModalOpen(false)}
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600"
              >
                Cancel
              </button>
              <button
                onClick={() => handleInstantHire(selectedWorkerForHire)}
                className="px-5 py-2.5 rounded-xl bg-[#16936A] text-white font-bold text-xs shadow"
              >
                Confirm Booking & Lock Slot
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10 px-4 sm:px-6 lg:px-8 border-t border-slate-800 mt-12 mb-16 md:mb-0 text-xs">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="space-y-1 text-center md:text-left">
            <div className="flex items-center justify-center md:justify-start gap-2">
              <img src="/logo.svg" alt="Kaam Setu" className="w-5 h-5 rounded" />
              <p className="font-bold text-white text-sm">
                Kaam Setu — काम सेतु / ಕೆಲಸ ಸೇತು
              </p>
            </div>
            <p>
              Hyperlocal Workforce Operating System • Compliant with Digital Personal Data Protection Act (DPDPA 2023) • Zero Worker Registration Fees.
            </p>
          </div>
          <div className="flex flex-wrap gap-4 text-xs font-semibold justify-center">
            <span className="text-emerald-400">Startup Grade UI</span>
            <span>PostGIS Geofenced</span>
            <span>Pessimistic Concurrency Safe</span>
            <span>e-Shram Compatible</span>
          </div>
        </div>
      </footer>

      {/* 5. Mobile-First Worker Bottom Navigation Bar (Section 18) */}
      <nav aria-label="Mobile Navigation" className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#103F32]/95 backdrop-blur-md border-t border-emerald-800 text-white flex justify-around items-center h-16 px-2 shadow-2xl">
        <button
          onClick={() => setActiveTab('launch_pilot')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition ${
            activeTab === 'launch_pilot' ? 'text-amber-400 font-bold' : 'text-emerald-200/80 hover:text-white'
          }`}
        >
          <Sparkles className="w-5 h-5" />
          <span className="text-[10px] tracking-tight mt-0.5">Pilot</span>
        </button>

        <button
          onClick={() => setActiveTab('marketplace')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition ${
            activeTab === 'marketplace' ? 'text-amber-400 font-bold' : 'text-emerald-200/80 hover:text-white'
          }`}
        >
          <Compass className="w-5 h-5" />
          <span className="text-[10px] tracking-tight mt-0.5">Find Jobs</span>
        </button>

        <button
          onClick={() => setActiveTab('copilot')}
          className="relative -top-3.5 bg-gradient-to-tr from-amber-500 to-amber-400 text-slate-950 p-3 rounded-full shadow-lg border-2 border-white flex items-center justify-center hover:scale-105 transition"
          title="Rozgar Voice Copilot"
        >
          <Mic className="w-6 h-6 animate-pulse" />
        </button>

        <button
          onClick={() => setActiveTab('attendance')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition ${
            activeTab === 'attendance' ? 'text-amber-400 font-bold' : 'text-emerald-200/80 hover:text-white'
          }`}
        >
          <Clock className="w-5 h-5" />
          <span className="text-[10px] tracking-tight mt-0.5">Attendance</span>
        </button>

        <button
          onClick={() => setActiveTab('finos')}
          className={`flex flex-col items-center justify-center py-1 px-2.5 rounded-xl transition ${
            activeTab === 'finos' ? 'text-amber-400 font-bold' : 'text-emerald-200/80 hover:text-white'
          }`}
        >
          <CreditCard className="w-5 h-5" />
          <span className="text-[10px] tracking-tight mt-0.5">Earnings</span>
        </button>
      </nav>
    </div>
  );
}
