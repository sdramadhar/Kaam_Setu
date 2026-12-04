import { z } from 'zod';
import {
  UserRole,
  SkillCategory,
  WageType,
  EmploymentType,
  HiringUrgency,
  JobStatus,
  ApplicationStatus,
  BookingStatus,
  AvailabilityStatus,
  OrganizationType,
} from '../../shared-types/src/index.ts';

// E.164 / Indian mobile number validator (10 digits starting with 6-9, optional +91 prefix)
export const PhoneNumberSchema = z
  .string()
  .trim()
  .transform((val) => {
    let clean = val.replace(/[\s-]/g, '');
    if (clean.startsWith('+91')) {
      clean = clean.slice(3);
    } else if (clean.startsWith('91') && clean.length === 12) {
      clean = clean.slice(2);
    } else if (clean.startsWith('0') && clean.length === 11) {
      clean = clean.slice(1);
    }
    return clean;
  })
  .refine((val) => /^[6-9]\d{9}$/.test(val), {
    message: 'Must be a valid 10-digit Indian mobile number starting with 6-9',
  });

export const RequestOtpSchema = z.object({
  phoneNumber: PhoneNumberSchema,
  purpose: z.enum(['LOGIN', 'REGISTER', 'VERIFY_PHONE', 'RECOVERY']).default('LOGIN'),
});

export const VerifyOtpSchema = z.object({
  challengeId: z.string().min(1, 'Verification challengeId is required').optional(),
  phoneNumber: PhoneNumberSchema,
  otpCode: z.string().regex(/^\d{6}$/, 'OTP must be exactly 6 digits'),
  purpose: z.enum(['LOGIN', 'REGISTER', 'VERIFY_PHONE', 'RECOVERY']).optional(),
  role: z
    .enum([
      'WORKER',
      'CUSTOMER',
      'EMPLOYER',
      'INDIVIDUAL',
      'INDIVIDUAL_EMPLOYER',
      'CONTRACTOR',
      'SMALL_BUSINESS',
      'BUSINESS_EMPLOYER',
      'ENTERPRISE',
      'ENTERPRISE_OWNER',
    ])
    .optional(),
  fullName: z.string().trim().min(2, 'Full name must be at least 2 characters').max(128).optional(),
  companyName: z.string().trim().max(160, 'Company name cannot exceed 160 characters').optional(),
  employerType: z
    .enum(['INDIVIDUAL', 'CONTRACTOR', 'SMALL_BUSINESS', 'BUSINESS_EMPLOYER', 'ENTERPRISE'])
    .optional(),
  primarySkill: z.string().trim().max(64).optional(),
  preferredLanguage: z.enum(['en', 'hi', 'kn']).optional(),
  locationConsentGranted: z.boolean().optional(),
});

export const EmployerProfileUpdateSchema = z.object({
  fullName: z.string().trim().min(2, 'Contact name must be at least 2 characters').max(128).optional(),
  companyName: z.string().trim().max(160).optional(),
  employerType: z
    .enum(['INDIVIDUAL', 'CONTRACTOR', 'SMALL_BUSINESS', 'BUSINESS_EMPLOYER', 'ENTERPRISE'])
    .default('INDIVIDUAL'),
  industry: z.string().trim().max(120).optional(),
  city: z.string().trim().max(64).optional(),
  preferredLanguage: z.enum(['en', 'hi', 'kn']).optional(),
});

export const RefreshTokenSchema = z.object({
  refreshToken: z.string().min(20, 'Refresh token required'),
});

export const GeoPointSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const EmergencyContactSchema = z.object({
  name: z.string().min(2).max(100),
  relationship: z.string().min(2).max(50),
  phone: PhoneNumberSchema,
});

export const WorkerSkillInputSchema = z.object({
  skillCode: z.nativeEnum(SkillCategory),
  proficiencyLevel: z.enum(['HELPER', 'BEGINNER', 'BASIC', 'INTERMEDIATE', 'SKILLED', 'EXPERT', 'MASTER']).default('INTERMEDIATE'),
  yearsExperience: z.number().min(0).max(50).default(1),
});

export const WorkerOnboardingSchema = z.object({
  fullName: z.string().min(2).max(128),
  primaryOccupation: z.nativeEnum(SkillCategory),
  skills: z.array(WorkerSkillInputSchema).min(1, 'Please select at least one skill'),
  experienceYears: z.number().min(0).max(50),
  dailyRateExpectedPaise: z.number().int().min(40000).max(1000000), // ₹400 to ₹10,000
  hourlyRateExpectedPaise: z.number().int().min(5000).max(200000).optional(),
  preferredWorkTimings: z.enum(['DAY', 'NIGHT', 'FLEXIBLE']).default('DAY'),
  serviceRadiusMeters: z.number().int().min(1000).max(50000).default(5000),
  homeLocation: GeoPointSchema.optional(),
  localityName: z.string().optional(),
  emergencyContact: EmergencyContactSchema.optional(),
  locationConsentGranted: z.boolean().default(true),
});

export const EmployerOnboardingSchema = z.object({
  fullName: z.string().min(2).max(128),
  employerType: z.enum(['INDIVIDUAL', 'CONTRACTOR', 'SMALL_BUSINESS', 'ENTERPRISE']).default('INDIVIDUAL'),
  organizationName: z.string().min(2).max(160).optional(),
  industry: z.string().optional(),
  contactEmail: z.string().email().optional(),
  worksiteTitle: z.string().min(3).max(128),
  worksiteAddress: z.string().min(5).max(255),
  worksiteCity: z.string().min(2).max(64).default('Bengaluru'),
  worksiteLocation: GeoPointSchema,
  geofenceRadiusMeters: z.number().int().min(30).max(500).default(75),
});

export const WorkerAvailabilityUpdateSchema = z.object({
  status: z.nativeEnum(AvailabilityStatus),
  isAvailableNow: z.boolean().optional(),
});

export const CreateWorksiteSchema = z.object({
  organizationId: z.string().optional(),
  title: z.string().min(3).max(128),
  addressLine: z.string().min(5).max(255),
  landmark: z.string().max(160).optional(),
  city: z.string().min(2).max(64).default('Bengaluru'),
  state: z.string().min(2).max(64).default('Karnataka'),
  postalCode: z.string().regex(/^\d{6}$/, 'Must be a 6-digit Indian PIN code'),
  location: GeoPointSchema,
  geofenceRadiusMeters: z.number().int().min(30).max(500).default(75),
  supervisorName: z.string().max(100).optional(),
  supervisorPhone: PhoneNumberSchema.optional(),
});

/**
 * Phase 3: Comprehensive Marketplace Job Posting Schema (28+ fields)
 */
export const CreateJobSchema = z.object({
  title: z.string().min(5).max(160),
  description: z.string().min(10).max(2000),
  trade: z.nativeEnum(SkillCategory),
  requiredSkills: z.array(z.nativeEnum(SkillCategory)).default([]),
  preferredProficiency: z.enum(['HELPER', 'BASIC', 'INTERMEDIATE', 'SKILLED', 'MASTER']).default('SKILLED'),
  experienceYearsRequired: z.number().min(0).max(40).default(1),
  employmentType: z.nativeEnum(EmploymentType).default(EmploymentType.DAILY_WAGE),
  urgency: z.nativeEnum(HiringUrgency).default(HiringUrgency.NORMAL),
  wageType: z.nativeEnum(WageType).default(WageType.DAILY),
  wageOfferedPaise: z.number().int().min(40000).max(2000000), // ₹400 to ₹20,000 (strictly in integer paise)
  overtimePolicy: z.string().max(255).optional(),
  paymentTerms: z.string().max(255).default('SAME_DAY_UPI'),
  headcountRequired: z.number().int().min(1).max(100).default(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'YYYY-MM-DD required'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  startTime: z.string().regex(/^\d{2}:\d{2}$/, 'HH:MM required'),
  estimatedDurationHours: z.number().min(1).max(24).default(8),
  worksiteId: z.string().optional(),
  worksiteAddress: z.string().min(5).max(255),
  worksiteLocation: GeoPointSchema,
  landmark: z.string().max(160).optional(),
  transportProvided: z.boolean().default(false),
  foodProvided: z.boolean().default(false),
  accommodationProvided: z.boolean().default(false),
  safetyGearRequired: z.array(z.string()).default([]),
  toolsProvided: z.boolean().default(false),
  physicalRequirements: z.array(z.string()).default([]),
  cancellationNoticeHours: z.number().int().min(0).max(72).default(4),
  status: z.nativeEnum(JobStatus).default(JobStatus.PUBLISHED),
});

export const UpdateJobSchema = CreateJobSchema.partial();

export const JobStateTransitionSchema = z.object({
  targetStatus: z.nativeEnum(JobStatus),
  reason: z.string().max(500).optional(),
});

export const JobApplicationSchema = z.object({
  expectedWagePaise: z.number().int().min(40000).max(2000000).optional(),
  workerNote: z.string().max(500).optional(),
});

export const CreateJobOfferSchema = z.object({
  jobId: z.string(),
  workerId: z.string(),
  offeredWagePaise: z.number().int().min(40000).max(2000000),
  note: z.string().max(500).optional(),
  expiresInMinutes: z.number().int().min(15).max(1440).default(120),
});

export const OfferCounterSchema = z.object({
  counterWagePaise: z.number().int().min(40000).max(2000000),
  note: z.string().max(500).optional(),
});

export const CreateBookingRequestSchema = z.object({
  jobId: z.string(),
  workerId: z.string(),
  agreedWagePaise: z.number().int().min(40000).max(2000000),
  slotStartTime: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/)),
  slotEndTime: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}/)),
  idempotencyKey: z.string().min(8).max(128),
});

export const AcceptWorkAgreementSchema = z.object({
  bookingId: z.string(),
  consentGranted: z.boolean().refine((val) => val === true, 'Consent must be explicitly accepted'),
});

export const JobDiscoveryQuerySchema = z.object({
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  radiusMeters: z.coerce.number().min(500).max(50000).default(10000),
  trade: z.string().optional(),
  employmentType: z.string().optional(),
  minWagePaise: z.coerce.number().int().optional(),
  maxWagePaise: z.coerce.number().int().optional(),
  urgency: z.string().optional(),
  sortBy: z.enum(['relevance', 'distance', 'wage', 'newest']).default('relevance'),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const WorkerDiscoveryQuerySchema = z.object({
  trade: z.string().optional(),
  experienceYearsMin: z.coerce.number().min(0).optional(),
  maxWagePaise: z.coerce.number().int().optional(),
  latitude: z.coerce.number().min(-90).max(90).optional(),
  longitude: z.coerce.number().min(-180).max(180).optional(),
  radiusMeters: z.coerce.number().min(500).max(50000).default(15000),
  availabilityOnly: z.coerce.boolean().default(true),
  verifiedOnly: z.coerce.boolean().default(false),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

export const DispatchOfferAcceptanceSchema = z.object({
  offerId: z.string(),
  trackingConsent: z.boolean(),
});

export const LocationUpdateSchema = z.object({
  assignmentId: z.string(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(500).optional(),
  speedMps: z.number().min(0).max(100).optional(),
  headingDegrees: z.number().min(0).max(360).optional(),
  recordedAt: z.string(),
});

export const WorksiteAttendanceCheckInSchema = z.object({
  assignmentId: z.string(),
  location: GeoPointSchema,
  qrCodeToken: z.string().optional(),
});

export const CreatePaymentOrderSchema = z.object({
  assignmentId: z.string(),
  amountPaise: z.number().int().positive(),
  idempotencyKey: z.string().min(8).max(128),
});

/**
 * Phase 4: Location Telemetry & Multimodal Routing Schemas
 */
export const LocationTelemetryUpdateSchema = z.object({
  assignmentId: z.string().optional(),
  sessionId: z.string().optional(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(1000).default(10),
  speedMps: z.number().min(0).max(150).optional(),
  headingDegrees: z.number().min(0).max(360).optional(),
  altitudeMeters: z.number().optional(),
  sequenceNumber: z.number().int().min(0).default(0),
  batteryLevel: z.number().min(0).max(100).optional(),
  recordedAt: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
});

export const BatchLocationTelemetrySchema = z.object({
  assignmentId: z.string().optional(),
  sessionId: z.string().optional(),
  telemetryPoints: z.array(LocationTelemetryUpdateSchema).optional(),
  breadcrumbs: z.array(z.any()).optional(),
}).refine((data) => (data.telemetryPoints && data.telemetryPoints.length > 0) || (data.breadcrumbs && data.breadcrumbs.length > 0), {
  message: 'Either telemetryPoints or breadcrumbs must be provided with at least 1 point',
});

export const CalculateRouteSchema = z.object({
  origin: GeoPointSchema,
  destination: GeoPointSchema,
  travelMode: z.enum([
    'WALKING',
    'BICYCLE',
    'TWO_WHEELER',
    'AUTO_RICKSHAW',
    'CAR',
    'BUS',
    'METRO',
    'TRANSIT',
  ]).default('TWO_WHEELER'),
  considerTraffic: z.boolean().default(false),
});

export const StartTrackingSessionSchema = z.object({
  assignmentId: z.string().optional(),
  consentGranted: z.boolean().refine((val) => val === true, 'Tracking consent must be explicitly granted'),
  travelMode: z.enum([
    'WALKING',
    'BICYCLE',
    'TWO_WHEELER',
    'AUTO_RICKSHAW',
    'CAR',
    'BUS',
    'TRANSIT',
  ]).default('TWO_WHEELER'),
  estimatedDurationMinutes: z.number().min(1).max(1440).optional(),
  initialLocation: GeoPointSchema.optional(),
});

export const GeofenceEventSchema = z.object({
  worksiteId: z.string(),
  assignmentId: z.string().optional(),
  location: GeoPointSchema,
  eventType: z.enum(['ENTRY', 'EXIT', 'DWELL']),
  dwellTimeSeconds: z.number().min(0).default(0),
  timestamp: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
});

export const EmergencyLocationShareSchema = z.object({
  contactName: z.string().min(2).max(100),
  contactPhone: PhoneNumberSchema,
  durationMinutes: z.number().int().min(15).max(720).default(120),
  initialLocation: GeoPointSchema.optional(),
});

export const GeocodeQuerySchema = z.object({
  query: z.string().min(2).max(255),
  city: z.string().default('Bengaluru'),
  limit: z.coerce.number().int().min(1).max(10).default(5),
});

export const ReverseGeocodeQuerySchema = z.object({
  latitude: z.coerce.number().min(-90).max(90),
  longitude: z.coerce.number().min(-180).max(180),
});

/**
 * Phase 5 Validation Schemas (AI, Rozgar Copilot & Multilingual Voice)
 */

export const CreateAiConversationSchema = z.object({
  initialLanguage: z.enum(['en-IN', 'hi-IN', 'kn-IN']).default('hi-IN'),
  contextJobId: z.string().optional(),
  title: z.string().max(128).optional(),
});

export const SendAiMessageSchema = z.object({
  conversationId: z.string().optional(),
  message: z.string().min(1, 'Message cannot be empty').max(2000),
  language: z.enum(['en-IN', 'hi-IN', 'kn-IN']).default('hi-IN'),
  audioBase64: z.string().optional(),
});

export const ConfirmAiActionSchema = z.object({
  actionToken: z.string().regex(/^act_[a-zA-Z0-9_\-]+$/, 'Invalid action confirmation token format'),
  approved: z.boolean(),
  reason: z.string().max(255).optional(),
});

export const TranscribeSpeechSchema = z.object({
  audioBase64: z.string().min(1, 'Audio payload required'),
  format: z.enum(['wav', 'mp3', 'webm', 'ogg', 'm4a']).default('webm'),
  language: z.enum(['en-IN', 'hi-IN', 'kn-IN']).optional(),
});

export const SynthesizeSpeechSchema = z.object({
  text: z.string().min(1).max(2000),
  language: z.enum(['en-IN', 'hi-IN', 'kn-IN']).default('hi-IN'),
  voiceGender: z.enum(['MALE', 'FEMALE']).default('FEMALE'),
});

export const SemanticSearchJobsSchema = z.object({
  query: z.string().min(1).max(500),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  radiusKm: z.number().min(1).max(50).default(15),
  minDailyWagePaise: z.number().int().min(0).optional(),
  tradeCategory: z.nativeEnum(SkillCategory).optional(),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const SemanticSearchWorkersSchema = z.object({
  query: z.string().min(1).max(500),
  tradeCategory: z.nativeEnum(SkillCategory).optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  radiusKm: z.number().min(1).max(50).default(15),
  limit: z.coerce.number().int().min(1).max(50).default(10),
});

export const RecommendCrewSchema = z.object({
  jobId: z.string().optional(),
  requiredTrades: z.array(z.object({
    trade: z.nativeEnum(SkillCategory),
    count: z.number().int().min(1).max(20),
  })).min(1, 'At least one trade is required'),
  totalBudgetPaise: z.number().int().min(50000).max(10000000), // ₹500 to ₹100,000
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  maxDistanceKm: z.number().min(1).max(50).default(20),
});

export const VoiceWageCounterofferSchema = z.object({
  applicationId: z.string(),
  spokenText: z.string().min(1),
  language: z.enum(['en-IN', 'hi-IN', 'kn-IN']).default('hi-IN'),
});

export const VoiceOnboardingUpdateSchema = z.object({
  transcript: z.string().min(2),
  language: z.enum(['en-IN', 'hi-IN', 'kn-IN']).default('hi-IN'),
  currentProfile: z.record(z.unknown()).optional(),
});

/**
 * Phase 6 Enterprise Workforce Validation Schemas
 */

export const CreateOrganizationSchema = z.object({
  name: z.string().min(2).max(128),
  organizationType: z.enum([
    'HOUSEHOLD',
    'CONTRACTOR',
    'SMALL_BUSINESS',
    'ENTERPRISE',
    'NGO',
    'TRAINING_INSTITUTE',
  ]).default('CONTRACTOR'),
  businessContactPhone: PhoneNumberSchema,
  businessEmail: z.string().email().optional(),
  registeredAddress: z.string().min(5).max(255).optional(),
  operationalCity: z.string().min(2).max(64).default('Bengaluru'),
});

export const InviteOrganizationMemberSchema = z.object({
  organizationId: z.string(),
  phone: PhoneNumberSchema,
  name: z.string().min(2).max(100),
  email: z.string().email().optional(),
  role: z.enum([
    'ORGANIZATION_ADMIN',
    'WORKFORCE_MANAGER',
    'OPERATIONS_MANAGER',
    'DISPATCHER',
    'CONTRACTOR',
    'WORKSITE_SUPERVISOR',
    'FINANCE_MANAGER',
    'SAFETY_OFFICER',
    'READ_ONLY_AUDITOR',
  ]).default('WORKFORCE_MANAGER'),
  assignedWorksiteIds: z.array(z.string()).default([]),
});

export const CreateEnterpriseWorksiteSchema = z.object({
  organizationId: z.string(),
  name: z.string().min(3).max(128),
  worksiteCode: z.string().min(2).max(32).optional(),
  address: z.string().min(5).max(255),
  city: z.string().default('Bengaluru'),
  state: z.string().default('Karnataka'),
  postalCode: z.string().default('560001'),
  location: GeoPointSchema,
  geofenceRadiusMeters: z.number().int().min(30).max(500).default(75),
  entranceInstructions: z.string().max(500).optional(),
  maxWorkforceCapacity: z.number().int().min(1).max(5000).default(50),
  operatingHours: z.object({
    open: z.string().regex(/^\d{2}:\d{2}$/).default('08:00'),
    close: z.string().regex(/^\d{2}:\d{2}$/).default('18:00'),
  }).optional(),
  safetyRequirements: z.array(z.string()).default(['HELMET', 'BOOTS']),
  emergencyContact: z.object({
    name: z.string().min(2),
    phone: PhoneNumberSchema,
  }),
});

export const CreateWorkforceRequestSchema = z.object({
  organizationId: z.string(),
  worksiteId: z.string(),
  title: z.string().min(3).max(128),
  shiftDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Must be YYYY-MM-DD'),
  shiftStartTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm').default('08:30'),
  shiftEndTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm').default('17:30'),
  reportingTime: z.string().regex(/^\d{2}:\d{2}$/, 'Must be HH:mm').default('08:15'),
  hiringDeadline: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'CRITICAL']).default('NORMAL'),
  requirements: z.array(z.object({
    trade: z.nativeEnum(SkillCategory),
    countRequired: z.number().int().min(1).max(100),
    dailyRatePaise: z.number().int().min(40000).max(1000000), // ₹400 to ₹10,000
    preferredProficiency: z.enum(['HELPER', 'BEGINNER', 'BASIC', 'INTERMEDIATE', 'SKILLED', 'EXPERT', 'MASTER']).default('INTERMEDIATE'),
  })).min(1, 'At least one skill requirement is required'),
});

export const BulkImportWorkforceItemSchema = z.object({
  trade: z.nativeEnum(SkillCategory),
  countRequired: z.coerce.number().int().min(1).max(100),
  dailyRatePaise: z.coerce.number().int().min(40000).max(1000000),
  preferredProficiency: z.enum(['HELPER', 'BEGINNER', 'BASIC', 'INTERMEDIATE', 'SKILLED', 'EXPERT', 'MASTER']).default('SKILLED'),
});

export const CreateShiftSchema = z.object({
  organizationId: z.string(),
  worksiteId: z.string(),
  name: z.string().min(2).max(100),
  shiftType: z.enum(['MORNING', 'AFTERNOON', 'EVENING', 'NIGHT', 'OVERNIGHT', 'CUSTOM', 'SPLIT', 'FLEXIBLE']).default('MORNING'),
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  endTime: z.string().regex(/^\d{2}:\d{2}$/),
  timezone: z.string().default('Asia/Kolkata'),
  breakDurationMinutes: z.number().int().min(0).max(180).default(60),
  requiredHeadcount: z.number().int().min(1).max(500),
  supervisorId: z.string().optional(),
});

export const RecurringShiftRuleSchema = z.object({
  shiftTemplateId: z.string(),
  frequency: z.enum(['DAILY', 'WEEKLY', 'WEEKDAYS', 'CUSTOM']),
  daysOfWeek: z.array(z.number().int().min(0).max(6)).default([1, 2, 3, 4, 5]), // Mon-Fri
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
  excludeHolidays: z.boolean().default(true),
});

export const WorkerAvailabilityCalendarSchema = z.object({
  workerId: z.string(),
  windows: z.array(z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(),
    dayOfWeek: z.number().int().min(0).max(6).optional(),
    startTime: z.string().regex(/^\d{2}:\d{2}$/),
    endTime: z.string().regex(/^\d{2}:\d{2}$/),
    isUnavailable: z.boolean().default(false),
    reason: z.string().max(200).optional(),
  })).min(1),
});

export const DispatchPlanSchema = z.object({
  workforceRequestId: z.string(),
  organizationId: z.string(),
  maxCandidateCount: z.number().int().min(1).max(200).default(50),
  maxTravelDistanceKm: z.number().min(1).max(50).default(15),
});

export const ConfirmDispatchBatchSchema = z.object({
  batchId: z.string(),
  invitationIds: z.array(z.string()).min(1),
  expiryMinutes: z.number().int().min(5).max(1440).default(120),
});

export const RespondInvitationSchema = z.object({
  invitationId: z.string(),
  accept: z.boolean(),
  reason: z.string().max(255).optional(),
});

export const WorkforceSimulationRequestSchema = z.object({
  organizationId: z.string(),
  title: z.string().min(2).max(100),
  demandSurgePct: z.number().min(-50).max(200).default(20),
  absenteeismRatePct: z.number().min(0).max(80).default(10),
  adjustedBudgetPaise: z.number().int().min(100000).max(100000000),
});

/**
 * Phase 7 Digital Attendance, Timesheets & Work Verification Schemas
 */

export const GenerateQRChallengeSchema = z.object({
  worksiteId: z.string(),
  shiftId: z.string().optional(),
  action: z.enum(['CHECK_IN', 'CHECK_OUT']).default('CHECK_IN'),
  validitySeconds: z.number().int().min(15).max(600).default(60),
});

export const RedeemQRChallengeSchema = z.object({
  challengeId: z.string(),
  signature: z.string(),
  nonce: z.string(),
  assignmentId: z.string(),
  location: GeoPointSchema.optional(),
  deviceTimestamp: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
});

export const CheckInAttendanceSchema = z.object({
  assignmentId: z.string(),
  shiftId: z.string().optional(),
  worksiteId: z.string(),
  verificationMethod: z.enum([
    'DYNAMIC_QR',
    'GEOFENCE_GPS',
    'SUPERVISOR_MANUAL',
    'WORKER_SELF_DECLARATION',
    'OFFLINE_SYNC',
  ]).default('GEOFENCE_GPS'),
  qrChallengeId: z.string().optional(),
  location: GeoPointSchema.optional(),
  deviceTimestamp: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
});

export const CheckOutAttendanceSchema = z.object({
  sessionId: z.string(),
  verificationMethod: z.enum([
    'DYNAMIC_QR',
    'GEOFENCE_GPS',
    'SUPERVISOR_MANUAL',
    'WORKER_SELF_DECLARATION',
    'OFFLINE_SYNC',
  ]).default('GEOFENCE_GPS'),
  qrChallengeId: z.string().optional(),
  location: GeoPointSchema.optional(),
  deviceTimestamp: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
  workSummaryNotes: z.string().max(500).optional(),
});

export const BreakEventSchema = z.object({
  sessionId: z.string(),
  isPaid: z.boolean().default(false),
  reason: z.string().max(200).optional(),
});

export const OfflineAttendanceSyncBatchSchema = z.object({
  workerId: z.string(),
  events: z.array(z.object({
    clientEventId: z.string(),
    assignmentId: z.string(),
    worksiteId: z.string(),
    eventType: z.enum(['CHECK_IN', 'CHECK_OUT', 'BREAK_START', 'BREAK_END']),
    clientTimestamp: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)),
    evidenceLocation: GeoPointSchema.optional(),
  })).min(1, 'At least one offline event is required'),
});

export const AttendanceCorrectionRequestSchema = z.object({
  sessionId: z.string(),
  proposedCheckIn: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)).optional(),
  proposedCheckOut: z.string().datetime().or(z.string().regex(/^\d{4}-\d{2}-\d{2}/)).optional(),
  proposedBreakMinutes: z.number().int().min(0).max(300).optional(),
  reason: z.string().min(5).max(500),
});

export const ReviewAttendanceCorrectionSchema = z.object({
  correctionId: z.string(),
  approved: z.boolean(),
  notes: z.string().max(500).optional(),
});

export const SubmitAttendanceDisputeSchema = z.object({
  sessionId: z.string(),
  timesheetId: z.string().optional(),
  disputeType: z.enum([
    'MISSING_HOURS',
    'OVERTIME_DISAGREEMENT',
    'UNAUTHORIZED_DEDUCTION',
    'COMPLETION_DISAGREEMENT',
  ]),
  description: z.string().min(10).max(1000),
  disputedAmountPaise: z.number().int().min(0).max(10000000),
});

export const ResolveAttendanceDisputeSchema = z.object({
  disputeId: z.string(),
  resolutionStatus: z.enum(['RESOLVED', 'REJECTED', 'ESCALATED']),
  resolutionNotes: z.string().min(5).max(1000),
  adjustedAmountPaise: z.number().int().min(0).optional(),
});

export const SubmitWorkCompletionSchema = z.object({
  assignmentId: z.string(),
  completionNotes: z.string().min(5).max(1000),
  checklist: z.array(z.object({
    task: z.string().min(2),
    completed: z.boolean(),
  })).default([]),
  evidencePhotosCount: z.number().int().min(0).max(10).default(0),
});

export const ApproveWorkCompletionSchema = z.object({
  declarationId: z.string(),
  approved: z.boolean(),
  feedback: z.string().max(500).optional(),
  rating: z.number().int().min(1).max(5).default(5),
});

export const GenerateTimesheetSchema = z.object({
  attendanceSessionId: z.string(),
  dailyOvertimeThresholdHours: z.number().min(4).max(12).default(8),
  overtimeMultiplier: z.number().min(1.0).max(3.0).default(1.5),
});

export const PreparePayrollSchema = z.object({
  timesheetId: z.string(),
  idempotencyKey: z.string().min(10).max(128),
});

// ========================================================
// PHASE 8: KAAMSETU FINOS VALIDATION SCHEMAS
// ========================================================

export const CreateFinosPaymentOrderSchema = z.object({
  employerId: z.string(),
  organizationId: z.string().optional(),
  wageObligationId: z.string().optional(),
  timesheetId: z.string().optional(),
  amountPaise: z.number().int().positive('Payment amount must be positive integer paise'),
  currency: z.literal('INR').default('INR'),
  provider: z.enum(['SANDBOX', 'RAZORPAY', 'CASHFREE']).default('SANDBOX'),
  idempotencyKey: z.string().min(8).max(128),
});

export const RegisterBeneficiarySchema = z.object({
  workerId: z.string(),
  accountType: z.enum(['BANK_ACCOUNT', 'VPA_UPI']),
  accountNumber: z.string().min(6).max(34),
  ifscOrProviderRouting: z.string().regex(/^[A-Z]{4}0[A-Z0-9]{6}$/, 'Invalid IFSC code').optional(),
  beneficiaryName: z.string().min(3).max(128),
  isDefault: z.boolean().default(true),
});

export const RequestWorkerPayoutSchema = z.object({
  workerId: z.string(),
  timesheetId: z.string(),
  wageObligationId: z.string(),
  beneficiaryId: z.string(),
  amountPaise: z.number().int().positive('Payout amount must be positive integer paise'),
  idempotencyKey: z.string().min(8).max(128),
});

export const CreatePayrollBatchSchema = z.object({
  organizationId: z.string(),
  batchTitle: z.string().min(3).max(128),
  timesheetIds: z.array(z.string()).min(1),
  scheduledPayoutDate: z.string().optional(),
  idempotencyKey: z.string().min(8).max(128),
});

export const SubmitPaymentDisputeSchema = z.object({
  raisedByUserId: z.string(),
  orderId: z.string().optional(),
  payoutId: z.string().optional(),
  timesheetId: z.string().optional(),
  reason: z.enum([
    'PAYMENT_NOT_RECEIVED',
    'INCORRECT_AMOUNT',
    'UNAUTHORIZED_DEDUCTION',
    'DOUBLE_CHARGE',
    'BENEFICIARY_MISMATCH',
    'OTHER',
  ]),
  description: z.string().min(10).max(1000),
  claimedAmountPaise: z.number().int().positive(),
  evidenceUrls: z.array(z.string().url()).default([]),
});

export const WebhookEventSchema = z.object({
  provider: z.enum(['SANDBOX', 'RAZORPAY', 'CASHFREE']),
  eventId: z.string().min(4),
  eventType: z.string().min(2),
  payload: z.record(z.any()),
  signature: z.string().optional(),
});

// ========================================================
// PHASE 9: KAAMSETU CONNECT & FLOW VALIDATION SCHEMAS
// ========================================================

export const CreateConversationSchema = z.object({
  type: z.enum(['DIRECT', 'ASSIGNMENT', 'WORKSITE_GROUP', 'ENTERPRISE_TEAM', 'SUPPORT']).default('DIRECT'),
  title: z.string().max(128).optional(),
  assignmentId: z.string().optional(),
  worksiteId: z.string().optional(),
  organizationId: z.string().optional(),
  participantUserIds: z.array(z.string()).min(1),
});

export const SendChatMessageSchema = z.object({
  conversationId: z.string(),
  senderUserId: z.string(),
  type: z.enum(['TEXT', 'VOICE', 'MEDIA', 'LOCATION_SHARE', 'SYSTEM_UPDATE']).default('TEXT'),
  textContent: z.string().max(5000).optional(),
  originalLanguage: z.string().default('en'),
  voiceMediaUrl: z.string().url().optional(),
  voiceDurationSeconds: z.number().int().min(1).max(300).optional(),
  sharedLocation: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    addressLabel: z.string().optional(),
    etaMinutes: z.number().optional(),
    isLive: z.boolean().default(false),
  }).optional(),
  idempotencyKey: z.string().min(8).max(128),
});

export const TranslateMessageSchema = z.object({
  messageId: z.string(),
  text: z.string().min(1).max(5000),
  sourceLanguage: z.string().optional(),
  targetLanguages: z.array(z.string()).default(['hi', 'kn', 'en']),
});

export const CreateSupportTicketSchema = z.object({
  category: z.enum([
    'ACCOUNT_ACCESS',
    'WORKER_ONBOARDING',
    'JOB_APPLICATION',
    'ASSIGNMENT_ISSUE',
    'NAVIGATION_GPS',
    'ATTENDANCE_HOURS',
    'PAYMENT_WAGES',
    'TECHNICAL_BUG',
    'SAFETY_CONCERN',
  ]),
  subject: z.string().min(5).max(128),
  description: z.string().min(10).max(2000),
  priority: z.enum(['LOW', 'NORMAL', 'HIGH', 'CRITICAL']).default('NORMAL'),
});

export const CreateWorkflowSchema = z.object({
  organizationId: z.string(),
  title: z.string().min(3).max(128),
  triggerEvent: z.string().min(3),
  conditions: z.array(z.object({
    field: z.string(),
    operator: z.enum(['EQUALS', 'GREATER_THAN', 'IN']),
    value: z.any(),
  })).default([]),
  actions: z.array(z.object({
    actionType: z.enum(['SEND_NOTIFICATION', 'SEND_WHATSAPP', 'CREATE_TASK', 'ESCALATE_TICKET']),
    params: z.record(z.any()),
  })).min(1),
});

export const UpdateCommunicationConsentSchema = z.object({
  whatsappOptIn: z.boolean().optional(),
  smsOptIn: z.boolean().optional(),
  emailOptIn: z.boolean().optional(),
  pushOptIn: z.boolean().optional(),
  voiceTranscriptionConsent: z.boolean().optional(),
  locationSharingConsent: z.boolean().optional(),
  marketingOptIn: z.boolean().optional(),
});

// ========================================================
// PHASE 10: KAAMSETU SHIELD & TRUST VALIDATION SCHEMAS
// ========================================================

export const ActivateEmergencySosSchema = z.object({
  workerId: z.string(),
  assignmentId: z.string().optional(),
  worksiteId: z.string().optional(),
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  accuracyMeters: z.number().min(0).max(1000).default(10),
  idempotencyKey: z.string().min(8).max(128),
});

export const RegisterEmergencyContactSchema = z.object({
  workerId: z.string(),
  contactName: z.string().min(2).max(128),
  relationship: z.string().min(2).max(64),
  phoneNumber: PhoneNumberSchema,
  preferredLanguage: z.string().default('en'),
  priorityOrder: z.number().int().min(1).max(5).default(1),
});

export const ReportHazardSchema = z.object({
  worksiteId: z.string(),
  isConfidential: z.boolean().default(false),
  hazardType: z.string().min(3).max(64),
  severity: z.enum(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']).default('MEDIUM'),
  description: z.string().min(10).max(2000),
  voiceNoteUrl: z.string().url().optional(),
  photoEvidenceUrls: z.array(z.string().url()).default([]),
});

export const SubmitSafetyChecklistSchema = z.object({
  assignmentId: z.string(),
  worksiteId: z.string(),
  checklistVersion: z.number().int().default(1),
  items: z.array(z.object({
    itemKey: z.string(),
    confirmed: z.boolean(),
  })).min(1),
  allPpeAvailable: z.boolean(),
  notes: z.string().max(500).optional(),
});

export const SubmitIncidentReportSchema = z.object({
  category: z.enum([
    'WORKPLACE_INJURY',
    'NEAR_MISS',
    'UNSAFE_WORKSITE',
    'HARASSMENT',
    'THREATS_VIOLENCE',
    'DISCRIMINATION',
    'WAGE_EXPLOITATION',
    'PAYMENT_WITHHOLDING',
    'FRAUD_SCAM',
    'IDENTITY_MISUSE',
    'UNSAFE_TRANSPORT',
    'OTHER',
  ]),
  subject: z.string().min(5).max(128),
  description: z.string().min(15).max(4000),
  assignmentId: z.string().optional(),
  isConfidential: z.boolean().default(true),
  evidenceUrls: z.array(z.string().url()).default([]),
});

export const StartSafeJourneySchema = z.object({
  workerId: z.string(),
  origin: GeoPointSchema,
  destination: z.object({
    latitude: z.number().min(-90).max(90),
    longitude: z.number().min(-180).max(180),
    label: z.string().min(2).max(128),
  }),
  expectedDurationMinutes: z.number().int().min(5).max(300).default(30),
  checkInIntervalMinutes: z.number().int().min(5).max(120).default(15),
});

// ========================================================
// PHASE 11: KAAMSETU SKILLOS, LEARN & WELFARE SCHEMAS
// ========================================================

export const AddWorkerSkillSchema = z.object({
  skillId: z.string().min(2).max(64),
  skillName: z.string().min(2).max(128),
  competencyLevel: z.enum(['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'MASTER']).default('INTERMEDIATE'),
  yearsExperience: z.number().min(0).max(50).default(1),
  evidenceUrls: z.array(z.string().url()).default([]),
});

export const ShareSkillPassportSchema = z.object({
  workerId: z.string(),
  expiresInHours: z.number().int().min(1).max(720).default(24), // 24-hour default
  discloseWorkHistory: z.boolean().default(true),
  discloseSafetyCerts: z.boolean().default(true),
});

export const EnrollCourseSchema = z.object({
  courseId: z.string(),
  workerId: z.string(),
  preferredLanguage: z.enum(['en', 'hi', 'kn']).default('en'),
});

export const SyncLessonProgressSchema = z.object({
  courseId: z.string(),
  lessonId: z.string(),
  workerId: z.string(),
  isCompleted: z.boolean(),
  scorePercent: z.number().min(0).max(100).optional(),
  syncedFromOffline: z.boolean().default(false),
});

export const SkillGapQuerySchema = z.object({
  workerId: z.string(),
  targetTrade: z.string().min(2).max(64),
});

export const DiscoverTrainingCentersSchema = z.object({
  latitude: z.number().min(-90).max(90).optional(),
  longitude: z.number().min(-180).max(180).optional(),
  radiusKm: z.number().min(1).max(100).default(25),
  trade: z.string().optional(),
});

export const ApplyApprenticeshipSchema = z.object({
  apprenticeshipId: z.string(),
  workerId: z.string(),
  coverNote: z.string().max(500).optional(),
});

export const WelfareEligibilityCheckSchema = z.object({
  schemeId: z.string(),
  workerId: z.string(),
  ageYears: z.number().int().min(14).max(90),
  occupation: z.string(),
  hasBocwRegistration: z.boolean().default(false),
  monthlyIncomePaise: z.number().int().min(0),
});

// ========================================================
// PHASE 12: ENTERPRISE INTELLIGENCE & SUPERADMIN SCHEMAS
// ========================================================

export const AnalyticsQuerySchema = z.object({
  city: z.string().optional(),
  trade: z.string().optional(),
  interval: z.enum(['HOURLY', 'DAILY', 'WEEKLY', 'MONTHLY']).default('DAILY'),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
});

export const UpdateFeatureFlagSchema = z.object({
  isEnabled: z.boolean(),
  rolloutPercentage: z.number().min(0).max(100).default(100),
  cityScope: z.string().optional(),
});

export const AcknowledgeOperationalAlertSchema = z.object({
  acknowledgedNote: z.string().max(500).optional(),
});

export const DecisionApprovalRequestSchema = z.object({
  decision: z.enum(['APPROVED', 'REJECTED']),
  reviewNote: z.string().min(5).max(1000),
});

export const BusinessCopilotQuerySchema = z.object({
  query: z.string().min(3).max(500),
  city: z.string().optional(),
});

export const CreateWorkforcePlanSchema = z.object({
  organizationId: z.string(),
  projectName: z.string().min(3).max(128),
  targetStartDate: z.string(),
  targetEndDate: z.string(),
  budgetPaise: z.number().int().min(100000),
  requirements: z.array(z.object({
    trade: z.string(),
    headcount: z.number().int().min(1),
    skillLevel: z.string().default('INTERMEDIATE'),
  })).min(1),
});

// ========================================================
// PHASE 13: PRODUCTION ENGINEERING & DEVSECOPS SCHEMAS
// ========================================================

export const TriggerDrBackupSchema = z.object({
  environment: z.enum(['STAGING', 'PRODUCTION']).default('STAGING'),
  storageTarget: z.string().default('gs://kaamsetu-backups-asia-south1/automated'),
  requestedBy: z.string().min(3).max(128),
});

export const UpdateRateLimitPolicySchema = z.object({
  endpointCategory: z.enum(['AUTH_OTP', 'BOOKING_DISPATCH', 'PAYMENT_OPERATIONS', 'GENERAL_API']),
  maxRequestsPerMinute: z.number().int().min(5).max(1000),
  blockDurationSeconds: z.number().int().min(10).max(86400),
});

// ========================================================
// PHASE 14: STARTUP LAUNCH, PILOT & BUSINESS OPERATIONS
// ========================================================

export const CreatePilotProgramSchema = z.object({
  code: z.string().min(3).max(32),
  name: z.string().min(5).max(128),
  location: z.string().min(3).max(128),
  cohort: z.enum([
    'BENGALURU_KORAMANGALA_CONSTRUCTION',
    'BENGALURU_HSR_DOMESTIC_FACILITIES',
    'BENGALURU_WHITEFIELD_LOGISTICS',
    'MUMBAI_THANE_ELECTRICAL',
  ]),
  targetWorkers: z.number().int().min(5).max(5000).default(50),
  targetEmployers: z.number().int().min(2).max(1000).default(10),
  startDate: z.string(),
  endDate: z.string(),
  leadCoordinator: z.string().min(2).max(128),
  notes: z.string().max(1000).optional(),
});

export const SubmitFieldSurveySchema = z.object({
  pilotProgramId: z.string(),
  respondentType: z.enum(['WORKER', 'EMPLOYER', 'CONTRACTOR', 'COMMUNITY_LEADER']),
  respondentId: z.string().optional(),
  respondentName: z.string().min(2).max(128).optional(),
  primaryTrade: z.string().optional(),
  languageUsed: z.enum(['hi', 'kn', 'en']).default('en'),
  easeOfUseRating: z.number().int().min(1).max(5),
  wageFairnessRating: z.number().int().min(1).max(5),
  safetyConfidenceRating: z.number().int().min(1).max(5),
  recommendToPeer: z.boolean().default(true),
  dailyIncomePrePlatformPaise: z.number().int().min(0).max(2000000).default(50000),
  dailyIncomePostPlatformPaise: z.number().int().min(0).max(2000000).default(65000),
  reportedDisputeEncountered: z.boolean().default(false),
  verbatimFeedback: z.string().min(3).max(2000),
  surveyorName: z.string().min(2).max(128),
});

export const CreateBusinessLeadSchema = z.object({
  businessName: z.string().min(2).max(160),
  contactPerson: z.string().min(2).max(128),
  contactEmail: z.string().email(),
  contactPhone: PhoneNumberSchema,
  city: z.string().min(2).max(64).default('Bengaluru'),
  industryCategory: z.string().min(2).max(64),
  estimatedDailyWorkforceNeeded: z.number().int().min(1).max(10000).default(5),
  tierInterest: z.enum(['STARTER_DIRECT', 'GROWTH_CONTRACTOR', 'ENTERPRISE_CONTROL_TOWER']).default('STARTER_DIRECT'),
  notes: z.string().max(1000).optional(),
});

export const UpdateBusinessLeadStatusSchema = z.object({
  status: z.enum(['NEW_INQUIRY', 'CONTACTED', 'DEMO_SCHEDULED', 'PILOT_COMMITTED', 'ACTIVE_PARTNER', 'CHURNED']),
  notes: z.string().max(1000).optional(),
});

export const ApproveLaunchAuditSchema = z.object({
  approverRole: z.enum(['LEAD_ENGINEER', 'OPERATIONS_HEAD']),
  approverName: z.string().min(2).max(128),
  confirmationToken: z.string().min(6),
  decisionNotes: z.string().min(5).max(1000),
});










