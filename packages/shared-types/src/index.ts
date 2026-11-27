/**
 * Kaam Setu (काम सेतु / ಕಾಮ್ ಸೇತು) — Canonical Shared Types & Domain Interfaces
 * Hyperlocal Workforce Operating System
 */

export const UserRole = {
  GUEST: 'GUEST',
  WORKER: 'WORKER',
  SKILLED_PROFESSIONAL: 'SKILLED_PROFESSIONAL',
  INDIVIDUAL_EMPLOYER: 'INDIVIDUAL_EMPLOYER',
  CONTRACTOR: 'CONTRACTOR',
  BUSINESS_EMPLOYER: 'BUSINESS_EMPLOYER',
  ENTERPRISE_OWNER: 'ENTERPRISE_OWNER',
  ORGANIZATION_MANAGER: 'ORGANIZATION_MANAGER',
  SITE_SUPERVISOR: 'SITE_SUPERVISOR',
  NGO_PARTNER: 'NGO_PARTNER',
  TRAINING_PARTNER: 'TRAINING_PARTNER',
  SUPPORT_AGENT: 'SUPPORT_AGENT',
  VERIFICATION_OFFICER: 'VERIFICATION_OFFICER',
  DISPUTE_MEDIATOR: 'DISPUTE_MEDIATOR',
  FINANCE_CONTROLLER: 'FINANCE_CONTROLLER',
  SYSTEM_ADMIN: 'SYSTEM_ADMIN',
  SECURITY_AUDITOR: 'SECURITY_AUDITOR',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const SkillCategory = {
  ELECTRICIAN: 'ELECTRICIAN',
  PLUMBER: 'PLUMBER',
  CARPENTER: 'CARPENTER',
  MASON: 'MASON',
  PAINTER: 'PAINTER',
  CONSTRUCTION_HELPER: 'CONSTRUCTION_HELPER',
  WELDER: 'WELDER',
  MECHANIC: 'MECHANIC',
  DRIVER: 'DRIVER',
  HOUSEKEEPING: 'HOUSEKEEPING',
  GARDENER: 'GARDENER',
  SECURITY_WORKER: 'SECURITY_WORKER',
  DELIVERY_WORKER: 'DELIVERY_WORKER',
  COOK: 'COOK',
  AGRICULTURAL_WORKER: 'AGRICULTURAL_WORKER',
  WAREHOUSE_WORKER: 'WAREHOUSE_WORKER',
  GENERAL_LABOUR: 'GENERAL_LABOUR',
  TECHNICIAN: 'TECHNICIAN',
} as const;
export type SkillCategory = (typeof SkillCategory)[keyof typeof SkillCategory];
export const TradeCategory = SkillCategory;
export type TradeCategory = (typeof TradeCategory)[keyof typeof TradeCategory];

export const AvailabilityStatus = {
  AVAILABLE: 'AVAILABLE',
  UNAVAILABLE: 'UNAVAILABLE',
  BUSY: 'BUSY',
  SCHEDULED: 'SCHEDULED',
  ON_BREAK: 'ON_BREAK',
} as const;
export type AvailabilityStatus = (typeof AvailabilityStatus)[keyof typeof AvailabilityStatus];

export const VerificationStatus = {
  NOT_SUBMITTED: 'NOT_SUBMITTED',
  PENDING_REVIEW: 'PENDING_REVIEW',
  VERIFIED: 'VERIFIED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
  REQUIRES_ADDITIONAL_INFO: 'REQUIRES_ADDITIONAL_INFO',
} as const;
export type VerificationStatus = (typeof VerificationStatus)[keyof typeof VerificationStatus];

export const OrganizationType = {
  HOUSEHOLD: 'HOUSEHOLD',
  CONTRACTOR: 'CONTRACTOR',
  SMALL_BUSINESS: 'SMALL_BUSINESS',
  ENTERPRISE: 'ENTERPRISE',
  NGO: 'NGO',
  TRAINING_INSTITUTE: 'TRAINING_INSTITUTE',
} as const;
export type OrganizationType = (typeof OrganizationType)[keyof typeof OrganizationType];

/**
 * Job Lifecycle States (Section 6)
 */
export const JobStatus = {
  DRAFT: 'DRAFT',
  PENDING_REVIEW: 'PENDING_REVIEW',
  PUBLISHED: 'PUBLISHED',
  PAUSED: 'PAUSED',
  PARTIALLY_FILLED: 'PARTIALLY_FILLED',
  FILLED: 'FILLED',
  SCHEDULED: 'SCHEDULED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
  DISPUTED: 'DISPUTED',
  ARCHIVED: 'ARCHIVED',
  // Backward compatibility alias:
  OPEN: 'PUBLISHED',
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

export const EmploymentType = {
  DAILY_WAGE: 'DAILY_WAGE',
  HOURLY: 'HOURLY',
  FIXED_PRICE: 'FIXED_PRICE',
  TEMPORARY: 'TEMPORARY',
  PART_TIME: 'PART_TIME',
  FULL_TIME: 'FULL_TIME',
  CONTRACT: 'CONTRACT',
  PROJECT_BASED: 'PROJECT_BASED',
  EMERGENCY: 'EMERGENCY',
  SAME_DAY: 'SAME_DAY',
  RECURRING: 'RECURRING',
} as const;
export type EmploymentType = (typeof EmploymentType)[keyof typeof EmploymentType];

export const HiringUrgency = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  URGENT: 'URGENT',
  EMERGENCY: 'EMERGENCY',
} as const;
export type HiringUrgency = (typeof HiringUrgency)[keyof typeof HiringUrgency];

export const WageType = {
  DAILY: 'DAILY',
  HOURLY: 'HOURLY',
  FIXED_PRICE: 'FIXED_PRICE',
  PIECE_RATE: 'PIECE_RATE',
  CONTRACT: 'CONTRACT',
} as const;
export type WageType = (typeof WageType)[keyof typeof WageType];

export const ApplicationStatus = {
  SUBMITTED: 'SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  SHORTLISTED: 'SHORTLISTED',
  OFFERED: 'OFFERED',
  ACCEPTED: 'ACCEPTED',
  REJECTED: 'REJECTED',
  WITHDRAWN: 'WITHDRAWN',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
} as const;
export type ApplicationStatus = (typeof ApplicationStatus)[keyof typeof ApplicationStatus];

export const BookingStatus = {
  REQUESTED: 'REQUESTED',
  PENDING_WORKER_ACCEPTANCE: 'PENDING_WORKER_ACCEPTANCE',
  CONFIRMED: 'CONFIRMED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
} as const;
export type BookingStatus = (typeof BookingStatus)[keyof typeof BookingStatus];

export const WorkAgreementStatus = {
  DRAFT: 'DRAFT',
  PENDING_SIGNATURES: 'PENDING_SIGNATURES',
  ACCEPTED: 'ACCEPTED',
  AMENDED: 'AMENDED',
  TERMINATED: 'TERMINATED',
  FULFILLED: 'FULFILLED',
} as const;
export type WorkAgreementStatus = (typeof WorkAgreementStatus)[keyof typeof WorkAgreementStatus];

export const AssignmentStatus = {
  REQUESTED: 'REQUESTED',
  OFFERED: 'OFFERED',
  ACCEPTED: 'ACCEPTED',
  PREPARING: 'PREPARING',
  EN_ROUTE: 'EN_ROUTE',
  NEARBY: 'NEARBY',
  ARRIVED: 'ARRIVED',
  CHECKED_IN: 'CHECKED_IN',
  WORKING: 'WORKING',
  COMPLETED: 'COMPLETED',
  PAYMENT_PENDING: 'PAYMENT_PENDING',
  PAID: 'PAID',
  CANCELLED: 'CANCELLED',
  DISPUTED: 'DISPUTED',
} as const;
export type AssignmentStatus = (typeof AssignmentStatus)[keyof typeof AssignmentStatus];

export const PaymentStatus = {
  CREATED: 'CREATED',
  AUTHORIZED: 'AUTHORIZED',
  CAPTURED: 'CAPTURED',
  FAILED: 'FAILED',
  REFUNDED: 'REFUNDED',
} as const;
export type PaymentStatus = (typeof PaymentStatus)[keyof typeof PaymentStatus];

export const SupportedLanguage = {
  EN: 'en',
  HI: 'hi',
  KN: 'kn',
} as const;
export type SupportedLanguage = (typeof SupportedLanguage)[keyof typeof SupportedLanguage];

/**
 * Phase 4: Travel Modes for Multimodal Routing Engine
 */
export const TravelMode = {
  WALKING: 'WALKING',
  BICYCLE: 'BICYCLE',
  TWO_WHEELER: 'TWO_WHEELER',
  AUTO_RICKSHAW: 'AUTO_RICKSHAW',
  CAR: 'CAR',
  BUS: 'BUS',
  METRO: 'METRO',
  TRANSIT: 'TRANSIT',
} as const;
export type TravelMode = (typeof TravelMode)[keyof typeof TravelMode];

/**
 * Phase 4: Journey States for Real-Time Workforce Navigation & Dispatch
 */
export const JourneyState = {
  NOT_STARTED: 'NOT_STARTED',
  PREPARING: 'PREPARING',
  EN_ROUTE: 'EN_ROUTE',
  NEAR_WORKSITE: 'NEAR_WORKSITE',
  ARRIVED: 'ARRIVED',
  CHECKED_IN: 'CHECKED_IN',
  WORKING: 'WORKING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type JourneyState = (typeof JourneyState)[keyof typeof JourneyState];

/**
 * Phase 4: Assignment-Scoped Tracking Session Status
 */
export const TrackingSessionStatus = {
  INITIATED: 'INITIATED',
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED',
  STOPPED: 'STOPPED',
  EXPIRED: 'EXPIRED',
  REVOKED: 'REVOKED',
} as const;
export type TrackingSessionStatus = (typeof TrackingSessionStatus)[keyof typeof TrackingSessionStatus];

/**
 * Phase 4: Location Telemetry Quality Intelligence
 */
export const LocationQuality = {
  HIGH: 'HIGH',
  ACCEPTABLE: 'ACCEPTABLE',
  LOW: 'LOW',
  REJECTED_IMPLAUSIBLE: 'REJECTED_IMPLAUSIBLE',
} as const;
export type LocationQuality = (typeof LocationQuality)[keyof typeof LocationQuality];

/**
 * Phase 4: Turn-by-Turn Navigation Maneuvers
 */
export const ManeuverType = {
  DEPART: 'DEPART',
  CONTINUE: 'CONTINUE',
  TURN_LEFT: 'TURN_LEFT',
  TURN_RIGHT: 'TURN_RIGHT',
  TURN_SLIGHT_LEFT: 'TURN_SLIGHT_LEFT',
  TURN_SLIGHT_RIGHT: 'TURN_SLIGHT_RIGHT',
  UTURN: 'UTURN',
  ROUNDABOUT: 'ROUNDABOUT',
  ARRIVE: 'ARRIVE',
} as const;
export type ManeuverType = (typeof ManeuverType)[keyof typeof ManeuverType];

/**
 * Phase 4: Traffic Data Status
 */
export const TrafficStatus = {
  LIVE_TRAFFIC: 'LIVE_TRAFFIC',
  NO_TRAFFIC_DATA: 'NO_TRAFFIC_DATA',
  CONGESTED: 'CONGESTED',
  MODERATE: 'MODERATE',
  CLEAR: 'CLEAR',
} as const;
export type TrafficStatus = (typeof TrafficStatus)[keyof typeof TrafficStatus];

export const NotificationType = {
  JOB_INVITATION: 'JOB_INVITATION',
  APPLICATION_RECEIVED: 'APPLICATION_RECEIVED',
  APPLICATION_SHORTLISTED: 'APPLICATION_SHORTLISTED',
  OFFER_RECEIVED: 'OFFER_RECEIVED',
  OFFER_ACCEPTED: 'OFFER_ACCEPTED',
  OFFER_REJECTED: 'OFFER_REJECTED',
  BOOKING_CONFIRMED: 'BOOKING_CONFIRMED',
  BOOKING_CANCELLED: 'BOOKING_CANCELLED',
  JOB_UPDATED: 'JOB_UPDATED',
  JOB_FILLED: 'JOB_FILLED',
  AGREEMENT_CREATED: 'AGREEMENT_CREATED',
  PAYMENT_RECEIVED: 'PAYMENT_RECEIVED',
} as const;
export type NotificationType = (typeof NotificationType)[keyof typeof NotificationType];

export interface GeoPoint {
  latitude: number;
  longitude: number;
}

export interface UserDto {
  id: string;
  phoneNumber: string;
  email?: string;
  fullName: string;
  avatarUrl?: string;
  preferredLanguage: SupportedLanguage;
  primaryRole: UserRole;
  isActive: boolean;
  isSuspended: boolean;
  onboardingCompleted: boolean;
  onboardingStep?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthSessionDto {
  id: string;
  userId: string;
  refreshTokenHash: string;
  userAgent?: string;
  ipAddress?: string;
  deviceType?: string;
  isValid: boolean;
  expiresAt: string;
  createdAt: string;
}

export interface SkillItemDto {
  id: string;
  code: SkillCategory;
  nameEn: string;
  nameHi: string;
  nameKn: string;
  category: string;
  synonyms: string[];
}

export interface WorkerSkillDto {
  id: string;
  skillId: string;
  skillCode: SkillCategory;
  name: string;
  proficiencyLevel: 'HELPER' | 'BEGINNER' | 'BASIC' | 'INTERMEDIATE' | 'SKILLED' | 'EXPERT' | 'MASTER';
  yearsExperience: number;
  isVerified: boolean;
  verificationSource?: string;
}

export interface WorkerProfileDto {
  id: string;
  userId: string;
  headline: string;
  primaryOccupation: SkillCategory;
  skills: WorkerSkillDto[];
  experienceYears: number;
  dailyRateExpectedPaise: number; // Stored strictly in paise
  hourlyRateExpectedPaise?: number;
  preferredWorkTimings?: string; // 'DAY' | 'NIGHT' | 'FLEXIBLE'
  preferredJobTypes?: WageType[];
  serviceRadiusMeters: number;
  homeLocation?: GeoPoint;
  currentLocation?: GeoPoint;
  lastLocationUpdateAt?: string;
  availabilityStatus: AvailabilityStatus;
  isAvailableNow: boolean;
  verificationStatus: VerificationStatus;
  profileCompletionScore: number; // 0 to 100
  averageRating: number;
  totalReviewsCount: number;
  completedJobsCount: number;
  verifiedBadge?: boolean;
  emergencyContact?: {
    name: string;
    relationship: string;
    phone: string;
  };
}

export interface WorksiteDto {
  id: string;
  organizationId?: string;
  employerId: string;
  title: string;
  addressLine: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  location: GeoPoint;
  geofenceRadiusMeters: number; // default 75m
  supervisorName?: string;
  supervisorPhone?: string;
  isActive: boolean;
}

export interface OrganizationDto {
  id: string;
  ownerId: string;
  name: string;
  orgType: OrganizationType;
  industry: string;
  description?: string;
  contactEmail?: string;
  contactPhone: string;
  addressLine: string;
  city: string;
  state: string;
  postalCode: string;
  registrationNumber?: string;
  verificationStatus: VerificationStatus;
  logoUrl?: string;
  worksitesCount: number;
  membersCount: number;
}

export interface JobDto {
  id: string;
  employerId: string;
  worksiteId: string;
  worksite?: WorksiteDto;
  title: string;
  trade: SkillCategory;
  description: string;
  employmentType: EmploymentType;
  urgency: HiringUrgency;
  requiredSkills: SkillCategory[];
  preferredProficiency?: 'HELPER' | 'BEGINNER' | 'BASIC' | 'INTERMEDIATE' | 'SKILLED' | 'EXPERT' | 'MASTER';
  experienceYearsRequired: number;
  wageType: WageType;
  wageOfferedPaise: number; // Strictly in integer paise
  overtimePolicy?: string;
  paymentTerms?: string;
  headcountRequired: number;
  headcountFilled: number;
  startDate: string;
  endDate?: string;
  startTime: string;
  estimatedDurationHours: number;
  transportProvided: boolean;
  foodProvided: boolean;
  accommodationProvided: boolean;
  safetyGearRequired: string[];
  toolsProvided: boolean;
  physicalRequirements?: string[];
  cancellationNoticeHours: number;
  status: JobStatus;
  location: GeoPoint;
  addressLine: string;
  landmark?: string;
  createdAt: string;
  updatedAt?: string;
}

export interface JobApplicationDto {
  id: string;
  jobId: string;
  workerId: string;
  workerName?: string;
  workerPhone?: string;
  workerOccupation?: SkillCategory;
  status: ApplicationStatus;
  expectedWagePaise?: number;
  workerNote?: string;
  appliedAt: string;
  shortlistedAt?: string;
  reviewedAt?: string;
  rejectionReason?: string;
}

export interface JobInvitationDto {
  id: string;
  jobId: string;
  workerId: string;
  employerId: string;
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';
  sentAt: string;
  expiresAt: string;
}

export interface JobOfferDto {
  id: string;
  jobId: string;
  workerId: string;
  employerId: string;
  offeredWagePaise: number;
  counterWagePaise?: number;
  lastNegotiatedBy?: 'EMPLOYER' | 'WORKER';
  negotiationCount: number;
  status: 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'EXPIRED';
  note?: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface BookingDto {
  id: string;
  jobId: string;
  workerId: string;
  employerId: string;
  status: BookingStatus;
  idempotencyKey: string;
  agreedWagePaise: number;
  assignmentId?: string;
  slotStartTime: string;
  slotEndTime: string;
  expiresAt: string;
  confirmedAt?: string;
  cancelledAt?: string;
  cancellationReason?: string;
  createdAt: string;
}

export interface WorkAgreementDto {
  id: string;
  bookingId: string;
  jobId: string;
  workerId: string;
  employerId: string;
  workerName: string;
  employerName: string;
  jobTitle: string;
  worksiteAddress: string;
  agreedWagePaise: number;
  wageType: WageType;
  hoursPerDay: number;
  overtimeRatePaise: number;
  safetyEquipmentMandated: string[];
  toolsProvided: boolean;
  transportProvided: boolean;
  cancellationNoticeHours: number;
  sha256Checksum: string;
  version: number;
  status: WorkAgreementStatus;
  workerAcceptedAt?: string;
  employerAcceptedAt?: string;
  createdAt: string;
}

export interface CrewRequirementDto {
  id: string;
  jobId: string;
  trade: SkillCategory;
  headcountNeeded: number;
  headcountFilled: number;
  assignedWorkers: string[];
}

export interface MatchingBreakdownDto {
  skillScore: number;       // 30%
  distanceScore: number;    // 20%
  availabilityScore: number;// 20%
  wageScore: number;        // 15%
  preferenceScore: number;  // 10%
  experienceScore: number;  // 5%
}

export interface ExplainableRecommendationDto {
  jobId?: string;
  workerId?: string;
  compositeScore: number;   // 0.0 to 1.0
  breakdown: MatchingBreakdownDto;
  explanations: {
    en: string[];
    hi: string[];
    kn: string[];
  };
  netEarnings?: {
    grossWagePaise: number;
    travelDistanceMeters: number;
    estimatedTransitCostPaise: number;
    otherExpensesPaise: number;
    netEarningsPaise: number;
    effectiveHourlyRatePaise: number;
  };
}

export interface NotificationDto {
  id: string;
  recipientId: string;
  type: NotificationType;
  title: string;
  message: string;
  metadata?: Record<string, any>;
  isRead: boolean;
  createdAt: string;
}

export interface DispatchOfferDto {
  id: string;
  jobId: string;
  workerId: string;
  jobTitle: string;
  trade: TradeCategory;
  offeredWagePaise: number;
  netEstimatedEarningsPaise: number;
  distanceMeters: number;
  estimatedTransitCostPaise: number;
  expiresAt: string; // 90-second countdown timestamp
  status: 'PENDING' | 'ACCEPTED' | 'DECLINED' | 'EXPIRED';
}

export interface AssignmentDto {
  id: string;
  jobId: string;
  workerId: string;
  employerId: string;
  status: AssignmentStatus;
  agreedWagePaise: number;
  trackingConsentGranted: boolean;
  startedAt?: string;
  arrivedAt?: string;
  checkedInAt?: string;
  completedAt?: string;
  createdAt: string;
}

export interface PaymentReceiptDto {
  id: string;
  assignmentId: string;
  payerId: string;
  payeeId: string;
  amountPaise: number;
  platformFeePaise: number;
  status: PaymentStatus;
  providerPaymentId?: string;
  idempotencyKey: string;
  settledAt: string;
}

/**
 * Provider-Independent Architecture Interfaces
 */
export interface IOtpProvider {
  generateAndSendOtp(phone: string, purpose?: string): Promise<{ challengeId: string; expiresAt: Date }>;
  verifyOtp(challengeId: string, phone: string, code: string): Promise<{ success: boolean; message?: string }>;
}

export interface ISmsProvider {
  sendSms(phoneNumber: string, message: string): Promise<boolean>;
}

export interface IEmailProvider {
  sendEmail(to: string, subject: string, htmlContent: string): Promise<boolean>;
}

export interface ISessionManager {
  createSession(userId: string, userAgent?: string, ip?: string): Promise<{ accessToken: string; refreshToken: string; sessionId: string }>;
  refreshSession(refreshToken: string): Promise<{ accessToken: string; refreshToken: string }>;
  revokeSession(sessionId: string): Promise<boolean>;
  revokeAllUserSessions(userId: string): Promise<boolean>;
  validateAccessToken(token: string): Promise<{ userId: string; role: UserRole } | null>;
}

export interface IVerificationProvider {
  submitRequest(userId: string, documentType: string, documentUrl: string): Promise<string>;
  checkStatus(requestId: string): Promise<VerificationStatus>;
}

/**
 * Validates state transitions in the Job Lifecycle State Machine (Section 6)
 */
export function canTransitionJob(current: JobStatus, target: JobStatus): boolean {
  const transitions: Record<JobStatus, JobStatus[]> = {
    [JobStatus.DRAFT]: [JobStatus.PENDING_REVIEW, JobStatus.PUBLISHED, JobStatus.CANCELLED, JobStatus.ARCHIVED],
    [JobStatus.PENDING_REVIEW]: [JobStatus.PUBLISHED, JobStatus.DRAFT, JobStatus.CANCELLED],
    [JobStatus.PUBLISHED]: [
      JobStatus.PAUSED,
      JobStatus.PARTIALLY_FILLED,
      JobStatus.FILLED,
      JobStatus.SCHEDULED,
      JobStatus.CANCELLED,
      JobStatus.EXPIRED,
    ],
    [JobStatus.PAUSED]: [JobStatus.PUBLISHED, JobStatus.CANCELLED, JobStatus.EXPIRED, JobStatus.ARCHIVED],
    [JobStatus.PARTIALLY_FILLED]: [
      JobStatus.FILLED,
      JobStatus.PAUSED,
      JobStatus.SCHEDULED,
      JobStatus.IN_PROGRESS,
      JobStatus.CANCELLED,
    ],
    [JobStatus.FILLED]: [JobStatus.SCHEDULED, JobStatus.IN_PROGRESS, JobStatus.CANCELLED],
    [JobStatus.SCHEDULED]: [JobStatus.IN_PROGRESS, JobStatus.CANCELLED, JobStatus.PARTIALLY_FILLED],
    [JobStatus.IN_PROGRESS]: [JobStatus.COMPLETED, JobStatus.DISPUTED, JobStatus.CANCELLED],
    [JobStatus.COMPLETED]: [JobStatus.ARCHIVED],
    [JobStatus.CANCELLED]: [JobStatus.ARCHIVED],
    [JobStatus.EXPIRED]: [JobStatus.PUBLISHED, JobStatus.ARCHIVED],
    [JobStatus.DISPUTED]: [JobStatus.COMPLETED, JobStatus.CANCELLED, JobStatus.ARCHIVED],
    [JobStatus.ARCHIVED]: [],
  };

  return transitions[current]?.includes(target) ?? false;
}

/**
 * Validates state transitions in the Application Lifecycle (Section 13)
 */
export function canTransitionApplication(
  current: ApplicationStatus,
  target: ApplicationStatus
): boolean {
  const transitions: Record<ApplicationStatus, ApplicationStatus[]> = {
    [ApplicationStatus.SUBMITTED]: [
      ApplicationStatus.UNDER_REVIEW,
      ApplicationStatus.SHORTLISTED,
      ApplicationStatus.REJECTED,
      ApplicationStatus.WITHDRAWN,
    ],
    [ApplicationStatus.UNDER_REVIEW]: [
      ApplicationStatus.SHORTLISTED,
      ApplicationStatus.OFFERED,
      ApplicationStatus.REJECTED,
      ApplicationStatus.WITHDRAWN,
    ],
    [ApplicationStatus.SHORTLISTED]: [
      ApplicationStatus.OFFERED,
      ApplicationStatus.REJECTED,
      ApplicationStatus.WITHDRAWN,
    ],
    [ApplicationStatus.OFFERED]: [
      ApplicationStatus.ACCEPTED,
      ApplicationStatus.REJECTED,
      ApplicationStatus.EXPIRED,
      ApplicationStatus.CANCELLED,
    ],
    [ApplicationStatus.ACCEPTED]: [ApplicationStatus.CANCELLED],
    [ApplicationStatus.REJECTED]: [],
    [ApplicationStatus.WITHDRAWN]: [],
    [ApplicationStatus.EXPIRED]: [],
    [ApplicationStatus.CANCELLED]: [],
  };

  return transitions[current]?.includes(target) ?? false;
}

/**
 * Validates state transitions in the Booking Lifecycle (Section 14 & 15)
 */
export function canTransitionBooking(
  current: BookingStatus,
  target: BookingStatus
): boolean {
  const transitions: Record<BookingStatus, BookingStatus[]> = {
    [BookingStatus.REQUESTED]: [
      BookingStatus.PENDING_WORKER_ACCEPTANCE,
      BookingStatus.CONFIRMED,
      BookingStatus.REJECTED,
      BookingStatus.EXPIRED,
      BookingStatus.CANCELLED,
    ],
    [BookingStatus.PENDING_WORKER_ACCEPTANCE]: [
      BookingStatus.CONFIRMED,
      BookingStatus.REJECTED,
      BookingStatus.EXPIRED,
      BookingStatus.CANCELLED,
    ],
    [BookingStatus.CONFIRMED]: [BookingStatus.CANCELLED],
    [BookingStatus.REJECTED]: [],
    [BookingStatus.EXPIRED]: [],
    [BookingStatus.CANCELLED]: [],
  };

  return transitions[current]?.includes(target) ?? false;
}

/**
 * Validates state transitions in the Journey State Machine
 */
export function canTransitionAssignment(
  current: AssignmentStatus,
  target: AssignmentStatus
): boolean {
  const validTransitions: Record<AssignmentStatus, AssignmentStatus[]> = {
    [AssignmentStatus.REQUESTED]: [AssignmentStatus.OFFERED, AssignmentStatus.CANCELLED],
    [AssignmentStatus.OFFERED]: [
      AssignmentStatus.ACCEPTED,
      AssignmentStatus.OFFERED, // retry/cascade
      AssignmentStatus.CANCELLED,
    ],
    [AssignmentStatus.ACCEPTED]: [AssignmentStatus.PREPARING, AssignmentStatus.CANCELLED],
    [AssignmentStatus.PREPARING]: [AssignmentStatus.EN_ROUTE, AssignmentStatus.CANCELLED],
    [AssignmentStatus.EN_ROUTE]: [
      AssignmentStatus.NEARBY,
      AssignmentStatus.ARRIVED,
      AssignmentStatus.CANCELLED,
    ],
    [AssignmentStatus.NEARBY]: [AssignmentStatus.ARRIVED, AssignmentStatus.CANCELLED],
    [AssignmentStatus.ARRIVED]: [AssignmentStatus.CHECKED_IN, AssignmentStatus.CANCELLED],
    [AssignmentStatus.CHECKED_IN]: [AssignmentStatus.WORKING, AssignmentStatus.DISPUTED],
    [AssignmentStatus.WORKING]: [AssignmentStatus.COMPLETED, AssignmentStatus.DISPUTED],
    [AssignmentStatus.COMPLETED]: [AssignmentStatus.PAYMENT_PENDING, AssignmentStatus.PAID],
    [AssignmentStatus.PAYMENT_PENDING]: [AssignmentStatus.PAID, AssignmentStatus.DISPUTED],
    [AssignmentStatus.PAID]: [],
    [AssignmentStatus.CANCELLED]: [],
    [AssignmentStatus.DISPUTED]: [AssignmentStatus.PAID, AssignmentStatus.CANCELLED],
  };

  return validTransitions[current]?.includes(target) ?? false;
}

/**
 * Phase 4: Location Telemetry & Real-Time Tracking Interfaces
 */
export interface LocationPointDto {
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedMps?: number;
  headingDegrees?: number;
  altitudeMeters?: number;
  sequenceNumber?: number;
  recordedAt: string;
  quality?: LocationQuality;
}

export interface TrackingSessionDto {
  id: string;
  assignmentId: string;
  workerId: string;
  employerId: string;
  status: TrackingSessionStatus;
  travelMode: TravelMode;
  consentGranted: boolean;
  startedAt: string;
  expiresAt: string;
  pausedAt?: string;
  resumedAt?: string;
  stoppedAt?: string;
  lastKnownLocation?: LocationPointDto;
  totalDistanceTraveledMeters: number;
}

export interface RouteStepDto {
  instruction: string;
  distanceMeters: number;
  durationSeconds: number;
  maneuver: ManeuverType;
  turnBearing?: number;
  location: GeoPoint;
}

export interface RouteDto {
  routeId: string;
  origin: GeoPoint;
  destination: GeoPoint;
  distanceMeters: number;
  durationSeconds: number;
  travelMode: TravelMode;
  polylineCoordinates: GeoPoint[];
  steps: RouteStepDto[];
  trafficStatus: TrafficStatus;
  isDeviationReroute: boolean;
  provider: string; // 'OSRM' | 'VALHALLA' | 'KAAM_SETU_INTERNAL'
  calculatedAt: string;
}

export interface ETAResultDto {
  assignmentId: string;
  estimatedArrivalTimestamp: string;
  remainingDurationSeconds: number;
  remainingDistanceMeters: number;
  travelMode: TravelMode;
  trafficStatus: TrafficStatus;
  trafficDelaySeconds: number;
  confidence: number; // 0.0 to 1.0
  isStale: boolean;
  calculatedAt: string;
}

export interface GeofenceStatusDto {
  worksiteId: string;
  isInside: boolean;
  distanceToCenterMeters: number;
  radiusMeters: number;
  dwellTimeSeconds: number;
  verifiedArrival: boolean;
  timestamp: string;
}

export interface EmergencySharingSessionDto {
  token: string;
  workerId: string;
  contactName: string;
  contactPhone: string;
  expiresAt: string;
  isActive: boolean;
  createdAt: string;
  lastLocation?: LocationPointDto;
}

export interface OfflineLocationBreadcrumbDto {
  sessionId: string;
  sequenceNumber: number;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  deviceTimestamp: string;
  synced: boolean;
}

export interface WorkforceArrivalSummaryDto {
  assignmentId: string;
  workerId: string;
  workerName: string;
  trade: SkillCategory;
  journeyState: JourneyState;
  distanceRemainingMeters: number;
  etaTimestamp: string;
  isDelayed: boolean;
  isInsideGeofence: boolean;
  lastUpdate: string;
}

/**
 * Validates state transitions in the Workforce Journey Lifecycle (Phase 4 Section 19)
 */
export function canTransitionJourney(
  current: JourneyState,
  target: JourneyState
): boolean {
  const transitions: Record<JourneyState, JourneyState[]> = {
    [JourneyState.NOT_STARTED]: [JourneyState.PREPARING, JourneyState.EN_ROUTE, JourneyState.CANCELLED],
    [JourneyState.PREPARING]: [JourneyState.EN_ROUTE, JourneyState.CANCELLED],
    [JourneyState.EN_ROUTE]: [JourneyState.NEAR_WORKSITE, JourneyState.ARRIVED, JourneyState.CANCELLED],
    [JourneyState.NEAR_WORKSITE]: [JourneyState.ARRIVED, JourneyState.EN_ROUTE, JourneyState.CANCELLED],
    [JourneyState.ARRIVED]: [JourneyState.CHECKED_IN, JourneyState.EN_ROUTE, JourneyState.CANCELLED],
    [JourneyState.CHECKED_IN]: [JourneyState.WORKING, JourneyState.CANCELLED],
    [JourneyState.WORKING]: [JourneyState.COMPLETED, JourneyState.CANCELLED],
    [JourneyState.COMPLETED]: [],
    [JourneyState.CANCELLED]: [],
  };

  return transitions[current]?.includes(target) ?? false;
}

/**
 * Phase 5: Advanced AI, Rozgar Copilot & Multilingual Voice Types
 */

export const AiProviderType = {
  GEMINI: 'GEMINI',
  OPENAI: 'OPENAI',
  BHASHINI: 'BHASHINI',
  WHISPER: 'WHISPER',
  SANDBOX: 'SANDBOX',
} as const;
export type AiProviderType = (typeof AiProviderType)[keyof typeof AiProviderType];

export const SpeechLanguage = {
  EN_IN: 'en-IN',
  HI_IN: 'hi-IN',
  KN_IN: 'kn-IN',
} as const;
export type SpeechLanguage = (typeof SpeechLanguage)[keyof typeof SpeechLanguage];

export const AiToolName = {
  SEARCH_JOBS: 'search_jobs',
  PREPARE_APPLICATION: 'prepare_application',
  SUBMIT_APPLICATION: 'submit_application',
  COMPARE_JOBS: 'compare_jobs',
  EXPLAIN_JOB: 'explain_job',
  CALCULATE_NET_EARNINGS: 'calculate_net_earnings',
  RECOMMEND_CREW: 'recommend_crew',
  GET_SKILL_PASSPORT: 'get_skill_passport',
  GENERATE_COUNTEROFFER: 'generate_counteroffer',
  GET_DEMAND_FORECAST: 'get_demand_forecast',
} as const;
export type AiToolName = (typeof AiToolName)[keyof typeof AiToolName];

export const ActionConfirmationStatus = {
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  REJECTED: 'REJECTED',
  EXPIRED: 'EXPIRED',
} as const;
export type ActionConfirmationStatus = (typeof ActionConfirmationStatus)[keyof typeof ActionConfirmationStatus];

export const RiskSignalType = {
  DUPLICATE_JOB_POST: 'DUPLICATE_JOB_POST',
  SUSPICIOUS_HIGH_WAGE: 'SUSPICIOUS_HIGH_WAGE',
  UNREALISTIC_HOURS: 'UNREALISTIC_HOURS',
  OFF_PLATFORM_PAYMENT_PROMPT: 'OFF_PLATFORM_PAYMENT_PROMPT',
  REPEATED_CANCELLATIONS: 'REPEATED_CANCELLATIONS',
  TELEPORT_GPS_ANOMALY: 'TELEPORT_GPS_ANOMALY',
  SUSPICIOUS_COMMUNICATION: 'SUSPICIOUS_COMMUNICATION',
} as const;
export type RiskSignalType = (typeof RiskSignalType)[keyof typeof RiskSignalType];

export interface AiMessageDto {
  id: string;
  conversationId: string;
  senderRole: 'USER' | 'ASSISTANT' | 'SYSTEM' | 'TOOL';
  content: string;
  language: SpeechLanguage;
  audioUrl?: string;
  toolCalls?: AiToolCallDto[];
  actionConfirmation?: ActionConfirmationDto;
  createdAt: string;
}

export interface AiToolCallDto {
  id: string;
  toolName: AiToolName;
  arguments: Record<string, unknown>;
  output?: Record<string, unknown>;
  requiresConfirmation?: boolean;
}

export interface ActionConfirmationDto {
  token: string;
  toolName: AiToolName;
  description: string;
  parameters: Record<string, unknown>;
  status: ActionConfirmationStatus;
  expiresAt: string;
}

export interface TranscribeResultDto {
  transcript: string;
  detectedLanguage: SpeechLanguage;
  confidence: number;
  durationSeconds: number;
  provider: string;
  isFallback: boolean;
}

export interface SynthesizeResultDto {
  audioBase64: string;
  format: 'mp3' | 'wav';
  language: SpeechLanguage;
  durationSeconds: number;
  provider: string;
}

export interface SemanticSearchResultDto<T> {
  item: T;
  score: number;
  semanticSimilarity: number;
  geoDistanceMeters?: number;
  wageFitPaise?: number;
  matchReasons: string[];
}

export interface SkillPassportDto {
  workerId: string;
  workerName: string;
  verifiedBadgesCount: number;
  primaryTrade: SkillCategory;
  verifiedSkills: Array<{
    skillCode: SkillCategory;
    proficiency: 'HELPER' | 'BEGINNER' | 'BASIC' | 'INTERMEDIATE' | 'SKILLED' | 'EXPERT' | 'MASTER';
    verifiedAt: string;
    issuer: string;
  }>;
  completedJobsCount: number;
  safetyScore: number; // 0 to 100
  attendancePunctualityPct: number; // 0 to 100
  shareToken?: string;
  shareUrl?: string;
  issuedAt: string;
}

export interface WageInsightDto {
  tradeCategory: SkillCategory;
  locality: string;
  city: string;
  sampleSize: number;
  percentile25Paise: number;
  medianPaise: number;
  percentile75Paise: number;
  statutoryFloorPaise: number;
  currency: 'INR';
  recommendedDailyRange: {
    minPaise: number;
    maxPaise: number;
  };
}

export interface CrewMemberRecommendationDto {
  workerId: string;
  workerName: string;
  trade: SkillCategory;
  dailyRatePaise: number;
  reliabilityScore: number;
  distanceKm: number;
  badgeLevel: string;
}

export interface SmartCrewRecommendationDto {
  jobId?: string;
  totalMembers: number;
  estimatedDailyCostPaise: number;
  budgetUtilizationPct: number;
  members: CrewMemberRecommendationDto[];
  skillsCoveragePct: number;
  unfulfilledTrades: SkillCategory[];
  optimizationNotes: string[];
}

export interface DemandForecastDto {
  locality: string;
  city: string;
  tradeCategory: SkillCategory;
  timeframe: 'NEXT_7_DAYS' | 'NEXT_14_DAYS' | 'NEXT_30_DAYS';
  forecastedDemandIndex: number; // 0 to 100
  historicalDemandIndex: number;
  trend: 'INCREASING' | 'STABLE' | 'DECREASING';
  confidenceScore: number; // 0.0 to 1.0
  isSufficientData: boolean;
  recommendedWorkerCount: number;
}

export interface RiskSignalDto {
  id: string;
  targetId: string;
  targetType: 'JOB' | 'WORKER' | 'EMPLOYER' | 'APPLICATION';
  signalType: RiskSignalType;
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  details: string;
  score: number; // 0.0 to 1.0
  createdAt: string;
}

/**
 * ============================================================================
 * Phase 6: Enterprise Workforce Dispatch, Shifts, Multi-Worksite & Control Tower
 * ============================================================================
 */

export const EnterpriseRole = {
  ORGANIZATION_OWNER: 'ORGANIZATION_OWNER',
  ORGANIZATION_ADMIN: 'ORGANIZATION_ADMIN',
  WORKFORCE_MANAGER: 'WORKFORCE_MANAGER',
  HR_MANAGER: 'HR_MANAGER',
  OPERATIONS_MANAGER: 'OPERATIONS_MANAGER',
  DISPATCHER: 'DISPATCHER',
  CONTRACTOR: 'CONTRACTOR',
  WORKSITE_SUPERVISOR: 'WORKSITE_SUPERVISOR',
  FINANCE_MANAGER: 'FINANCE_MANAGER',
  SAFETY_OFFICER: 'SAFETY_OFFICER',
  READ_ONLY_AUDITOR: 'READ_ONLY_AUDITOR',
  WORKER: 'WORKER',
  PLATFORM_ADMIN: 'PLATFORM_ADMIN',
} as const;
export type EnterpriseRole = (typeof EnterpriseRole)[keyof typeof EnterpriseRole];

export const ShiftType = {
  MORNING: 'MORNING',
  AFTERNOON: 'AFTERNOON',
  EVENING: 'EVENING',
  NIGHT: 'NIGHT',
  OVERNIGHT: 'OVERNIGHT',
  CUSTOM: 'CUSTOM',
  SPLIT: 'SPLIT',
  FLEXIBLE: 'FLEXIBLE',
} as const;
export type ShiftType = (typeof ShiftType)[keyof typeof ShiftType];

export const ShiftStatus = {
  DRAFT: 'DRAFT',
  SCHEDULED: 'SCHEDULED',
  PUBLISHED: 'PUBLISHED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
} as const;
export type ShiftStatus = (typeof ShiftStatus)[keyof typeof ShiftStatus];

export const WorkforceRequestStatus = {
  DRAFT: 'DRAFT',
  PUBLISHED: 'PUBLISHED',
  RECRUITING: 'RECRUITING',
  PARTIALLY_FILLED: 'PARTIALLY_FILLED',
  FILLED: 'FILLED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
} as const;
export type WorkforceRequestStatus = (typeof WorkforceRequestStatus)[keyof typeof WorkforceRequestStatus];

export const DispatchBatchStatus = {
  CREATED: 'CREATED',
  MATCHING: 'MATCHING',
  REVIEW_REQUIRED: 'REVIEW_REQUIRED',
  INVITING: 'INVITING',
  PARTIALLY_ACCEPTED: 'PARTIALLY_ACCEPTED',
  FULFILLED: 'FULFILLED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
} as const;
export type DispatchBatchStatus = (typeof DispatchBatchStatus)[keyof typeof DispatchBatchStatus];

export const InvitationStatus = {
  PENDING: 'PENDING',
  ACCEPTED: 'ACCEPTED',
  DECLINED: 'DECLINED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
} as const;
export type InvitationStatus = (typeof InvitationStatus)[keyof typeof InvitationStatus];

export const RecurrenceFrequency = {
  DAILY: 'DAILY',
  WEEKLY: 'WEEKLY',
  WEEKDAYS: 'WEEKDAYS',
  CUSTOM: 'CUSTOM',
} as const;
export type RecurrenceFrequency = (typeof RecurrenceFrequency)[keyof typeof RecurrenceFrequency];

export interface OrganizationMemberDto {
  id: string;
  organizationId: string;
  userId: string;
  userName: string;
  userEmail?: string;
  userPhone: string;
  role: EnterpriseRole;
  assignedWorksiteIds?: string[];
  invitedAt: string;
  isActive: boolean;
}

export interface EnterpriseWorksiteDto {
  id: string;
  organizationId: string;
  worksiteCode: string;
  name: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  location: GeoPoint;
  geofenceRadiusMeters: number;
  entranceInstructions?: string;
  maxWorkforceCapacity: number;
  operatingHours: { open: string; close: string };
  assignedSupervisorIds: string[];
  safetyRequirements: string[];
  emergencyContact: { name: string; phone: string };
  status: 'ACTIVE' | 'SUSPENDED' | 'ARCHIVED';
  createdAt: string;
}

export interface WorkforceRequirementItemDto {
  trade: SkillCategory;
  countRequired: number;
  countFilled: number;
  preferredProficiency?: 'HELPER' | 'BEGINNER' | 'BASIC' | 'INTERMEDIATE' | 'SKILLED' | 'EXPERT' | 'MASTER';
  dailyRatePaise: number;
}

export interface WorkforceRequestDto {
  id: string;
  organizationId: string;
  title: string;
  worksiteId: string;
  worksiteName: string;
  status: WorkforceRequestStatus;
  items: WorkforceRequirementItemDto[];
  totalWorkersRequired: number;
  totalWorkersFilled: number;
  shiftDate: string;
  shiftStartTime: string;
  shiftEndTime: string;
  reportingTime: string;
  hiringDeadline: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'CRITICAL';
  totalBudgetPaise: number;
  createdAt: string;
}

export interface ShiftDto {
  id: string;
  organizationId: string;
  worksiteId: string;
  name: string;
  shiftType: ShiftType;
  date: string;
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  timezone: string;
  breakDurationMinutes: number;
  requiredHeadcount: number;
  assignedHeadcount: number;
  supervisorId?: string;
  status: ShiftStatus;
  isOvernight: boolean;
  createdAt: string;
}

export interface ShiftRecurrenceRuleDto {
  id: string;
  shiftTemplateId: string;
  frequency: RecurrenceFrequency;
  daysOfWeek: number[]; // 0 = Sunday, 1 = Monday, etc.
  startDate: string;
  endDate?: string;
  excludeHolidays: boolean;
}

export interface WorkerAvailabilityWindowDto {
  id: string;
  workerId: string;
  dayOfWeek?: number;
  date?: string; // YYYY-MM-DD
  startTime: string; // HH:mm
  endTime: string;   // HH:mm
  isUnavailable: boolean;
  reason?: string;
}

export interface DispatchInvitationDto {
  id: string;
  batchId: string;
  workforceRequestId: string;
  shiftId?: string;
  workerId: string;
  workerName: string;
  workerPhone: string;
  trade: SkillCategory;
  offeredDailyWagePaise: number;
  status: InvitationStatus;
  expiresAt: string;
  sentAt: string;
  respondedAt?: string;
}

export interface DispatchBatchDto {
  id: string;
  organizationId: string;
  workforceRequestId: string;
  status: DispatchBatchStatus;
  invitationsCount: number;
  acceptedCount: number;
  declinedCount: number;
  invitations: DispatchInvitationDto[];
  createdAt: string;
  expiresAt: string;
}

export interface WorkforceWaitlistEntryDto {
  id: string;
  workforceRequestId: string;
  shiftId?: string;
  workerId: string;
  workerName: string;
  trade: SkillCategory;
  reliabilityScore: number;
  distanceKm: number;
  joinedAt: string;
  status: 'ACTIVE' | 'OFFERED' | 'EXPIRED' | 'WITHDRAWN';
}

export interface ReplacementRecommendationDto {
  originalAssignmentId: string;
  workerId: string;
  workerName: string;
  trade: SkillCategory;
  dailyRatePaise: number;
  reliabilityScore: number;
  estimatedArrivalMinutes: number;
  matchScore: number;
  reason: string;
}

export interface ContractorProfileDto {
  id: string;
  organizationId: string;
  contractorName: string;
  contactPerson: string;
  phone: string;
  email?: string;
  assignedWorksiteIds: string[];
  activeWorkersCount: number;
  verificationStatus: VerificationStatus;
  rating: number;
}

export interface WorkforceCapacitySnapshotDto {
  organizationId: string;
  worksiteId?: string;
  date: string;
  totalRequired: number;
  totalConfirmed: number;
  totalEnRoute: number;
  totalArrived: number;
  unfilledVacancies: number;
  capacityUtilizationPct: number;
  skillShortages: Array<{ trade: SkillCategory; deficit: number }>;
}

export interface EnterpriseControlTowerMetricsDto {
  organizationId: string;
  timestamp: string;
  activeWorkforceCount: number;
  activeWorksitesCount: number;
  todayShiftsCount: number;
  requiredHeadcount: number;
  confirmedHeadcount: number;
  enRouteHeadcount: number;
  arrivedHeadcount: number;
  openVacanciesCount: number;
  pendingInvitationsCount: number;
  fillRatePct: number;
  delayedArrivalsCount: number;
  estimatedDailyCostPaise: number;
}

export interface WorkforceSimulationScenarioDto {
  id: string;
  title: string;
  organizationId: string;
  demandSurgePct: number;
  absenteeismRatePct: number;
  adjustedBudgetPaise: number;
  simulatedShiftCoveragePct: number;
  estimatedStaffingDeficit: number;
  projectedCostPaise: number;
  isFeasible: boolean;
  warnings: string[];
}

/**
 * ============================================================================
 * Phase 7: Intelligent Digital Attendance, Smart Timesheets & Work Verification
 * ============================================================================
 */

export const AttendanceEventType = {
  CHECK_IN: 'CHECK_IN',
  CHECK_OUT: 'CHECK_OUT',
  BREAK_START: 'BREAK_START',
  BREAK_END: 'BREAK_END',
} as const;
export type AttendanceEventType = (typeof AttendanceEventType)[keyof typeof AttendanceEventType];

export const AttendanceState = {
  NOT_STARTED: 'NOT_STARTED',
  CHECK_IN_PENDING: 'CHECK_IN_PENDING',
  CHECKED_IN: 'CHECKED_IN',
  ON_BREAK: 'ON_BREAK',
  CHECK_OUT_PENDING: 'CHECK_OUT_PENDING',
  CHECKED_OUT: 'CHECKED_OUT',
  UNDER_REVIEW: 'UNDER_REVIEW',
  VERIFIED: 'VERIFIED',
  CORRECTION_REQUESTED: 'CORRECTION_REQUESTED',
  DISPUTED: 'DISPUTED',
  FINALIZED: 'FINALIZED',
} as const;
export type AttendanceState = (typeof AttendanceState)[keyof typeof AttendanceState];

export const AttendanceVerificationMethod = {
  DYNAMIC_QR: 'DYNAMIC_QR',
  GEOFENCE_GPS: 'GEOFENCE_GPS',
  SUPERVISOR_MANUAL: 'SUPERVISOR_MANUAL',
  WORKER_SELF_DECLARATION: 'WORKER_SELF_DECLARATION',
  OFFLINE_SYNC: 'OFFLINE_SYNC',
} as const;
export type AttendanceVerificationMethod = (typeof AttendanceVerificationMethod)[keyof typeof AttendanceVerificationMethod];

export const TimesheetStatus = {
  DRAFT: 'DRAFT',
  GENERATED: 'GENERATED',
  WORKER_REVIEW: 'WORKER_REVIEW',
  SUPERVISOR_REVIEW: 'SUPERVISOR_REVIEW',
  APPROVED: 'APPROVED',
  CORRECTION_REQUESTED: 'CORRECTION_REQUESTED',
  DISPUTED: 'DISPUTED',
  FINALIZED: 'FINALIZED',
  PAYROLL_READY: 'PAYROLL_READY',
} as const;
export type TimesheetStatus = (typeof TimesheetStatus)[keyof typeof TimesheetStatus];

export const WorkCompletionStatus = {
  NOT_STARTED: 'NOT_STARTED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETION_SUBMITTED: 'COMPLETION_SUBMITTED',
  REVIEW_PENDING: 'REVIEW_PENDING',
  PARTIALLY_COMPLETED: 'PARTIALLY_COMPLETED',
  COMPLETED: 'COMPLETED',
  DISPUTED: 'DISPUTED',
  FINALIZED: 'FINALIZED',
} as const;
export type WorkCompletionStatus = (typeof WorkCompletionStatus)[keyof typeof WorkCompletionStatus];

export const DisputeStatus = {
  OPEN: 'OPEN',
  ACKNOWLEDGED: 'ACKNOWLEDGED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  INFORMATION_REQUESTED: 'INFORMATION_REQUESTED',
  RESOLVED: 'RESOLVED',
  ESCALATED: 'ESCALATED',
  CLOSED: 'CLOSED',
} as const;
export type DisputeStatus = (typeof DisputeStatus)[keyof typeof DisputeStatus];

export interface QRChallengeDto {
  challengeId: string;
  worksiteId: string;
  shiftId?: string;
  action: 'CHECK_IN' | 'CHECK_OUT';
  issuedAt: string;
  expiresAt: string;
  signature: string;
  nonce: string;
}

export interface AttendanceSessionDto {
  id: string;
  workerId: string;
  workerName: string;
  assignmentId: string;
  shiftId?: string;
  worksiteId: string;
  worksiteName: string;
  organizationId: string;
  state: AttendanceState;
  checkInTimestamp?: string;
  checkInMethod?: AttendanceVerificationMethod;
  checkOutTimestamp?: string;
  checkOutMethod?: AttendanceVerificationMethod;
  breakDurationMinutes: number;
  totalWorkingMinutes: number;
  overtimeMinutes: number;
  isVerified: boolean;
  isDisputed: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface BreakSessionDto {
  id: string;
  attendanceSessionId: string;
  workerId: string;
  startTime: string;
  endTime?: string;
  durationMinutes: number;
  isPaid: boolean;
  reason?: string;
}

export interface TimesheetDto {
  id: string;
  attendanceSessionId: string;
  workerId: string;
  workerName: string;
  worksiteId: string;
  organizationId: string;
  shiftDate: string;
  regularMinutes: number;
  overtimeMinutes: number;
  unpaidBreakMinutes: number;
  paidBreakMinutes: number;
  baseWagePaise: number;
  overtimeWagePaise: number;
  allowancePaise: number;
  grossEarnedPaise: number;
  netPayablePaise: number;
  status: TimesheetStatus;
  version: number;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface AttendanceCorrectionRequestDto {
  id: string;
  attendanceSessionId: string;
  timesheetId?: string;
  workerId: string;
  proposedCheckIn?: string;
  proposedCheckOut?: string;
  proposedBreakMinutes?: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  reviewerId?: string;
  reviewerNotes?: string;
  submittedAt: string;
  resolvedAt?: string;
}

export interface AttendanceDisputeDto {
  id: string;
  attendanceSessionId: string;
  timesheetId?: string;
  workerId: string;
  workerName: string;
  employerId: string;
  disputeType: 'MISSING_HOURS' | 'OVERTIME_DISAGREEMENT' | 'UNAUTHORIZED_DEDUCTION' | 'COMPLETION_DISAGREEMENT';
  description: string;
  disputedAmountPaise: number;
  status: DisputeStatus;
  resolutionNotes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkCompletionDeclarationDto {
  id: string;
  assignmentId: string;
  workerId: string;
  worksiteId: string;
  status: WorkCompletionStatus;
  completionNotes: string;
  checklistItems: Array<{ task: string; completed: boolean }>;
  evidencePhotosCount: number;
  supervisorSignOff: boolean;
  submittedAt: string;
  signedOffAt?: string;
}

export interface PayrollPreparationRecordDto {
  id: string;
  timesheetId: string;
  workerId: string;
  workerName: string;
  organizationId: string;
  grossEarnedPaise: number;
  deductionsPaise: number;
  netPayablePaise: number;
  currency: 'INR';
  isLocked: boolean;
  idempotencyKey: string;
  preparedAt: string;
}

/**
 * Validates Attendance State Machine transitions
 */
export function canTransitionAttendance(
  current: AttendanceState,
  target: AttendanceState
): boolean {
  const transitions: Record<AttendanceState, AttendanceState[]> = {
    [AttendanceState.NOT_STARTED]: [AttendanceState.CHECK_IN_PENDING, AttendanceState.CHECKED_IN],
    [AttendanceState.CHECK_IN_PENDING]: [AttendanceState.CHECKED_IN, AttendanceState.UNDER_REVIEW],
    [AttendanceState.CHECKED_IN]: [AttendanceState.ON_BREAK, AttendanceState.CHECK_OUT_PENDING, AttendanceState.CHECKED_OUT],
    [AttendanceState.ON_BREAK]: [AttendanceState.CHECKED_IN, AttendanceState.CHECKED_OUT],
    [AttendanceState.CHECK_OUT_PENDING]: [AttendanceState.CHECKED_OUT, AttendanceState.UNDER_REVIEW],
    [AttendanceState.CHECKED_OUT]: [AttendanceState.UNDER_REVIEW, AttendanceState.VERIFIED, AttendanceState.CORRECTION_REQUESTED, AttendanceState.DISPUTED],
    [AttendanceState.UNDER_REVIEW]: [AttendanceState.VERIFIED, AttendanceState.CORRECTION_REQUESTED, AttendanceState.DISPUTED],
    [AttendanceState.VERIFIED]: [AttendanceState.CORRECTION_REQUESTED, AttendanceState.DISPUTED, AttendanceState.FINALIZED],
    [AttendanceState.CORRECTION_REQUESTED]: [AttendanceState.UNDER_REVIEW, AttendanceState.VERIFIED, AttendanceState.DISPUTED],
    [AttendanceState.DISPUTED]: [AttendanceState.UNDER_REVIEW, AttendanceState.VERIFIED, AttendanceState.FINALIZED],
    [AttendanceState.FINALIZED]: [],
  };

  return transitions[current]?.includes(target) ?? false;
}

// ========================================================
// PHASE 8: KAAMSETU FINOS — FINANCIAL OPERATING SYSTEM
// ========================================================

export const PaymentOrderStatus = {
  CREATED: 'CREATED',
  PAYMENT_PENDING: 'PAYMENT_PENDING',
  PROCESSING: 'PROCESSING',
  AUTHORIZED: 'AUTHORIZED',
  CAPTURED: 'CAPTURED',
  FAILED: 'FAILED',
  EXPIRED: 'EXPIRED',
  CANCELLED: 'CANCELLED',
  PARTIALLY_REFUNDED: 'PARTIALLY_REFUNDED',
  REFUNDED: 'REFUNDED',
  DISPUTED: 'DISPUTED',
} as const;
export type PaymentOrderStatus = (typeof PaymentOrderStatus)[keyof typeof PaymentOrderStatus];

export const WorkerPayoutStatus = {
  NOT_ELIGIBLE: 'NOT_ELIGIBLE',
  ELIGIBLE: 'ELIGIBLE',
  APPROVAL_PENDING: 'APPROVAL_PENDING',
  APPROVED: 'APPROVED',
  QUEUED: 'QUEUED',
  SUBMITTED: 'SUBMITTED',
  PROCESSING: 'PROCESSING',
  SUCCEEDED: 'SUCCEEDED',
  FAILED: 'FAILED',
  REVERSED: 'REVERSED',
  RECONCILIATION_REQUIRED: 'RECONCILIATION_REQUIRED',
} as const;
export type WorkerPayoutStatus = (typeof WorkerPayoutStatus)[keyof typeof WorkerPayoutStatus];

export const BeneficiaryStatus = {
  NOT_CONFIGURED: 'NOT_CONFIGURED',
  VERIFICATION_PENDING: 'VERIFICATION_PENDING',
  VERIFIED: 'VERIFIED',
  VERIFICATION_FAILED: 'VERIFICATION_FAILED',
  UPDATE_PENDING: 'UPDATE_PENDING',
  DISABLED: 'DISABLED',
} as const;
export type BeneficiaryStatus = (typeof BeneficiaryStatus)[keyof typeof BeneficiaryStatus];

export const BeneficiaryAccountType = {
  BANK_ACCOUNT: 'BANK_ACCOUNT',
  VPA_UPI: 'VPA_UPI',
} as const;
export type BeneficiaryAccountType = (typeof BeneficiaryAccountType)[keyof typeof BeneficiaryAccountType];

export const LedgerAccountType = {
  ASSET: 'ASSET',
  LIABILITY: 'LIABILITY',
  EQUITY: 'EQUITY',
  REVENUE: 'REVENUE',
  EXPENSE: 'EXPENSE',
} as const;
export type LedgerAccountType = (typeof LedgerAccountType)[keyof typeof LedgerAccountType];

export const LedgerEntryDirection = {
  DEBIT: 'DEBIT',
  CREDIT: 'CREDIT',
} as const;
export type LedgerEntryDirection = (typeof LedgerEntryDirection)[keyof typeof LedgerEntryDirection];

export const FinancialReconciliationStatus = {
  MATCHED: 'MATCHED',
  DISCREPANCY_DETECTED: 'DISCREPANCY_DETECTED',
  INVESTIGATION_REQUIRED: 'INVESTIGATION_REQUIRED',
  RESOLVED: 'RESOLVED',
} as const;
export type FinancialReconciliationStatus = (typeof FinancialReconciliationStatus)[keyof typeof FinancialReconciliationStatus];

export const PaymentDisputeStatus = {
  OPEN: 'OPEN',
  UNDER_REVIEW: 'UNDER_REVIEW',
  EVIDENCE_SUBMITTED: 'EVIDENCE_SUBMITTED',
  RESOLVED_WORKER: 'RESOLVED_WORKER',
  RESOLVED_EMPLOYER: 'RESOLVED_EMPLOYER',
  DISMISSED: 'DISMISSED',
} as const;
export type PaymentDisputeStatus = (typeof PaymentDisputeStatus)[keyof typeof PaymentDisputeStatus];

export const PaymentProtectionStatus = {
  UNFUNDED: 'UNFUNDED',
  FUNDED_IN_PROTECTION: 'FUNDED_IN_PROTECTION',
  DISBURSEMENT_ELIGIBLE: 'DISBURSEMENT_ELIGIBLE',
  DISBURSED: 'DISBURSED',
  REFUNDED: 'REFUNDED',
  LOCKED_IN_DISPUTE: 'LOCKED_IN_DISPUTE',
} as const;
export type PaymentProtectionStatus = (typeof PaymentProtectionStatus)[keyof typeof PaymentProtectionStatus];

export interface PaymentOrderDto {
  id: string;
  orderReference: string;
  employerId: string;
  organizationId?: string;
  wageObligationId?: string;
  timesheetId?: string;
  amountPaise: number;
  currency: 'INR';
  provider: 'SANDBOX' | 'RAZORPAY' | 'CASHFREE';
  providerOrderId?: string;
  status: PaymentOrderStatus;
  upiPaymentLink?: string;
  qrPayload?: string;
  idempotencyKey: string;
  expiresAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface PayoutBeneficiaryDto {
  id: string;
  workerId: string;
  accountType: BeneficiaryAccountType;
  maskedAccountNumber: string; // e.g. "•••• •••• 4219" or "mu••••@okhdfcbank"
  ifscOrProviderRouting?: string; // e.g. "HDFC0001234"
  beneficiaryName: string;
  status: BeneficiaryStatus;
  providerBeneficiaryId?: string;
  isDefault: boolean;
  coolingPeriodEndsAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkerPayoutRequestDto {
  id: string;
  workerId: string;
  timesheetId: string;
  wageObligationId: string;
  beneficiaryId: string;
  amountPaise: number;
  currency: 'INR';
  status: WorkerPayoutStatus;
  provider: 'SANDBOX' | 'RAZORPAYX' | 'CASHFREE';
  providerPayoutId?: string;
  failureReason?: string;
  idempotencyKey: string;
  submittedAt?: string;
  succeededAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LedgerAccountDto {
  id: string;
  accountCode: string; // e.g. "1010-PROVIDER-CLEARING", "2010-WAGE-PAYABLES"
  accountName: string;
  accountType: LedgerAccountType;
  currency: 'INR';
  balancePaise: number;
}

export interface LedgerEntryDto {
  id: string;
  accountId: string;
  accountCode: string;
  direction: LedgerEntryDirection;
  amountPaise: number;
}

export interface LedgerJournalDto {
  id: string;
  journalReference: string;
  sourceEvent: string; // e.g. "EMPLOYER_PAYMENT_CAPTURED", "WORKER_PAYOUT_SUCCEEDED"
  sourceReferenceId: string;
  entries: LedgerEntryDto[];
  totalDebitPaise: number;
  totalCreditPaise: number;
  isBalanced: boolean;
  isImmutable: boolean;
  reversalOfJournalId?: string;
  createdAt: string;
}

export interface WageObligationDto {
  id: string;
  timesheetId: string;
  assignmentId: string;
  workerId: string;
  employerId: string;
  organizationId?: string;
  grossAmountPaise: number;
  deductionsPaise: number;
  netPayablePaise: number;
  currency: 'INR';
  protectionStatus: PaymentProtectionStatus;
  isFunded: boolean;
  fundingReference?: string;
  createdAt: string;
  updatedAt: string;
}

export interface DigitalWageReceiptDto {
  id: string;
  receiptNumber: string;
  workerId: string;
  workerName: string;
  employerId: string;
  employerName: string;
  assignmentId: string;
  timesheetId: string;
  payoutId: string;
  workPeriodStart: string;
  workPeriodEnd: string;
  regularWagesPaise: number;
  overtimeWagesPaise: number;
  allowancesPaise: number;
  grossEarnedPaise: number;
  deductionsPaise: number;
  netPaidPaise: number;
  maskedDestination: string;
  providerTransactionRef: string;
  paidAt: string;
  sha256VerificationHash: string;
}

export interface FinancialReconciliationCaseDto {
  id: string;
  orderId?: string;
  payoutId?: string;
  providerReference?: string;
  expectedAmountPaise: number;
  recordedAmountPaise: number;
  discrepancyPaise: number;
  status: FinancialReconciliationStatus;
  notes?: string;
  resolvedAt?: string;
  createdAt: string;
}

export interface EarnedWageAccessEligibilityDto {
  workerId: string;
  totalEarnedUnpaidPaise: number;
  maxEligibleDrawPaise: number;
  availableFundingPaise: number;
  isEligibleForImmediatePayout: boolean;
  ineligibilityReason?: string;
  transparentProcessingFeePaise: number;
}

// ========================================================
// PHASE 9: KAAMSETU CONNECT & FLOW — COMMUNICATION & WORKFLOW
// ========================================================

export const ConversationType = {
  DIRECT: 'DIRECT',
  ASSIGNMENT: 'ASSIGNMENT',
  WORKSITE_GROUP: 'WORKSITE_GROUP',
  ENTERPRISE_TEAM: 'ENTERPRISE_TEAM',
  SUPPORT: 'SUPPORT',
} as const;
export type ConversationType = (typeof ConversationType)[keyof typeof ConversationType];

export const ConversationStatus = {
  ACTIVE: 'ACTIVE',
  ARCHIVED: 'ARCHIVED',
  MUTED: 'MUTED',
  RESTRICTED: 'RESTRICTED',
  CLOSED: 'CLOSED',
} as const;
export type ConversationStatus = (typeof ConversationStatus)[keyof typeof ConversationStatus];

export const MessageDeliveryStatus = {
  LOCAL_PENDING: 'LOCAL_PENDING',
  SERVER_ACCEPTED: 'SERVER_ACCEPTED',
  QUEUED: 'QUEUED',
  SENT: 'SENT',
  DELIVERED: 'DELIVERED',
  READ: 'READ',
  FAILED: 'FAILED',
} as const;
export type MessageDeliveryStatus = (typeof MessageDeliveryStatus)[keyof typeof MessageDeliveryStatus];

export const MessageType = {
  TEXT: 'TEXT',
  VOICE: 'VOICE',
  MEDIA: 'MEDIA',
  LOCATION_SHARE: 'LOCATION_SHARE',
  SYSTEM_UPDATE: 'SYSTEM_UPDATE',
} as const;
export type MessageType = (typeof MessageType)[keyof typeof MessageType];

export const WorkflowExecutionStatus = {
  CREATED: 'CREATED',
  SCHEDULED: 'SCHEDULED',
  RUNNING: 'RUNNING',
  WAITING: 'WAITING',
  APPROVAL_REQUIRED: 'APPROVAL_REQUIRED',
  COMPLETED: 'COMPLETED',
  FAILED: 'FAILED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
} as const;
export type WorkflowExecutionStatus = (typeof WorkflowExecutionStatus)[keyof typeof WorkflowExecutionStatus];

export const SupportTicketStatus = {
  OPEN: 'OPEN',
  TRIAGED: 'TRIAGED',
  ASSIGNED: 'ASSIGNED',
  IN_PROGRESS: 'IN_PROGRESS',
  WAITING_FOR_USER: 'WAITING_FOR_USER',
  ESCALATED: 'ESCALATED',
  RESOLVED: 'RESOLVED',
  CLOSED: 'CLOSED',
} as const;
export type SupportTicketStatus = (typeof SupportTicketStatus)[keyof typeof SupportTicketStatus];

export const SupportTicketPriority = {
  LOW: 'LOW',
  NORMAL: 'NORMAL',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;
export type SupportTicketPriority = (typeof SupportTicketPriority)[keyof typeof SupportTicketPriority];

export interface ConversationDto {
  id: string;
  type: ConversationType;
  title?: string;
  assignmentId?: string;
  worksiteId?: string;
  organizationId?: string;
  participantUserIds: string[];
  status: ConversationStatus;
  lastMessagePreview?: string;
  lastMessageTimestamp?: string;
  unreadCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface ChatMessageDto {
  id: string;
  conversationId: string;
  senderUserId: string;
  senderName: string;
  type: MessageType;
  textContent?: string;
  originalLanguage?: string;
  translatedText?: Record<string, string>; // { hi: "...", kn: "...", en: "..." }
  voiceMediaUrl?: string;
  voiceDurationSeconds?: number;
  voiceTranscript?: string;
  sharedLocation?: {
    latitude: number;
    longitude: number;
    addressLabel?: string;
    etaMinutes?: number;
    isLive: boolean;
    expiresAt?: string;
  };
  deliveryStatus: MessageDeliveryStatus;
  idempotencyKey: string;
  createdAt: string;
  deliveredAt?: string;
  readAt?: string;
}

export interface MultilingualTranslationResultDto {
  originalText: string;
  detectedLanguage: string;
  translations: {
    en: string;
    hi: string;
    kn: string;
  };
  cached: boolean;
}

export interface VoiceMessageTranscriptionDto {
  audioUrl: string;
  language: string;
  transcriptText: string;
  confidenceScore: number;
  durationSeconds: number;
}

export interface WorkflowDefinitionDto {
  id: string;
  organizationId: string;
  title: string;
  triggerEvent: string; // e.g. "SHIFT_REMINDER_T_MINUS_2H", "PAYMENT_OBLIGATION_PENDING"
  conditions: Array<{ field: string; operator: 'EQUALS' | 'GREATER_THAN' | 'IN'; value: any }>;
  actions: Array<{ actionType: 'SEND_NOTIFICATION' | 'SEND_WHATSAPP' | 'CREATE_TASK' | 'ESCALATE_TICKET'; params: Record<string, any> }>;
  isActive: boolean;
  version: number;
  createdAt: string;
}

export interface WorkflowExecutionRecordDto {
  id: string;
  workflowId: string;
  triggerContext: Record<string, any>;
  status: WorkflowExecutionStatus;
  executedActionsCount: number;
  failureReason?: string;
  idempotencyKey: string;
  startedAt: string;
  completedAt?: string;
}

export interface SupportTicketDto {
  id: string;
  ticketNumber: string;
  category: string;
  subject: string;
  description: string;
  raisedByUserId: string;
  assignedSupportAgentId?: string;
  priority: SupportTicketPriority;
  status: SupportTicketStatus;
  internalNotes?: string[];
  createdAt: string;
  updatedAt: string;
  resolvedAt?: string;
}

export interface CommunicationConsentRecordDto {
  id: string;
  userId: string;
  whatsappOptIn: boolean;
  smsOptIn: boolean;
  emailOptIn: boolean;
  pushOptIn: boolean;
  voiceTranscriptionConsent: boolean;
  locationSharingConsent: boolean;
  marketingOptIn: boolean;
  updatedAt: string;
}

// ========================================================
// PHASE 10: KAAMSETU SHIELD & TRUST — SAFETY & INTEGRITY
// ========================================================

export const EmergencySosStatus = {
  CREATED: 'CREATED',
  ACTIVATED: 'ACTIVATED',
  ALERT_QUEUED: 'ALERT_QUEUED',
  ALERT_SENT: 'ALERT_SENT',
  CONTACT_ACKNOWLEDGED: 'CONTACT_ACKNOWLEDGED',
  ASSISTANCE_IN_PROGRESS: 'ASSISTANCE_IN_PROGRESS',
  RESOLUTION_REQUESTED: 'RESOLUTION_REQUESTED',
  RESOLVED: 'RESOLVED',
  CANCELLED: 'CANCELLED',
} as const;
export type EmergencySosStatus = (typeof EmergencySosStatus)[keyof typeof EmergencySosStatus];

export const HazardSeverity = {
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;
export type HazardSeverity = (typeof HazardSeverity)[keyof typeof HazardSeverity];

export const IncidentReportCategory = {
  WORKPLACE_INJURY: 'WORKPLACE_INJURY',
  NEAR_MISS: 'NEAR_MISS',
  UNSAFE_WORKSITE: 'UNSAFE_WORKSITE',
  HARASSMENT: 'HARASSMENT',
  THREATS_VIOLENCE: 'THREATS_VIOLENCE',
  DISCRIMINATION: 'DISCRIMINATION',
  WAGE_EXPLOITATION: 'WAGE_EXPLOITATION',
  PAYMENT_WITHHOLDING: 'PAYMENT_WITHHOLDING',
  FRAUD_SCAM: 'FRAUD_SCAM',
  IDENTITY_MISUSE: 'IDENTITY_MISUSE',
  UNSAFE_TRANSPORT: 'UNSAFE_TRANSPORT',
  OTHER: 'OTHER',
} as const;
export type IncidentReportCategory = (typeof IncidentReportCategory)[keyof typeof IncidentReportCategory];

export const EmployerVerificationStatus = {
  UNVERIFIED: 'UNVERIFIED',
  CONTACT_VERIFIED: 'CONTACT_VERIFIED',
  DOCUMENTS_SUBMITTED: 'DOCUMENTS_SUBMITTED',
  UNDER_REVIEW: 'UNDER_REVIEW',
  VERIFIED: 'VERIFIED',
  EXPIRED: 'EXPIRED',
  REJECTED: 'REJECTED',
  SUSPENDED: 'SUSPENDED',
} as const;
export type EmployerVerificationStatus = (typeof EmployerVerificationStatus)[keyof typeof EmployerVerificationStatus];

export interface EmergencyContactDto {
  id: string;
  workerId: string;
  contactName: string;
  relationship: string;
  phoneNumber: string; // E.164 formatted
  preferredLanguage: string;
  priorityOrder: number;
  isConfirmed: boolean;
  createdAt: string;
}

export interface EmergencyIncidentDto {
  id: string;
  workerId: string;
  workerName: string;
  assignmentId?: string;
  worksiteId?: string;
  status: EmergencySosStatus;
  activationCoordinates?: {
    latitude: number;
    longitude: number;
    accuracyMeters: number;
    timestamp: string;
  };
  sharingToken: string;
  sharingExpiresAt: string;
  isSharingRevoked: boolean;
  contactsAlertedCount: number;
  contactsAcknowledgedCount: number;
  timelineEvents: Array<{ event: string; timestamp: string; details?: string }>;
  resolutionNotes?: string;
  createdAt: string;
  resolvedAt?: string;
}

export interface WorksiteHazardReportDto {
  id: string;
  worksiteId: string;
  reporterUserId: string;
  isConfidential: boolean;
  hazardType: string;
  severity: HazardSeverity;
  description: string;
  voiceNoteUrl?: string;
  photoEvidenceUrls: string[];
  isResolved: boolean;
  correctiveAction?: string;
  resolvedByUserId?: string;
  reportedAt: string;
  resolvedAt?: string;
}

export interface SafetyChecklistResponseDto {
  id: string;
  assignmentId: string;
  workerId: string;
  worksiteId: string;
  checklistVersion: number;
  itemsAcknowledged: Array<{ itemKey: string; confirmed: boolean }>;
  allPpeAvailable: boolean;
  notes?: string;
  submittedAt: string;
}

export interface IncidentReportDto {
  id: string;
  caseNumber: string;
  reporterUserId: string;
  isConfidential: boolean;
  category: IncidentReportCategory;
  subject: string;
  description: string;
  assignmentId?: string;
  evidenceUrls: string[];
  evidenceSha256Hashes: string[];
  status: 'SUBMITTED' | 'UNDER_REVIEW' | 'ACTION_REQUIRED' | 'RESOLVED' | 'CLOSED';
  investigationNotes?: string[];
  createdAt: string;
  updatedAt: string;
}

export interface EmployerTrustIndicatorDto {
  employerId: string;
  organizationId?: string;
  verificationStatus: EmployerVerificationStatus;
  verificationScope: string;
  completedAssignmentsCount: number;
  onTimePaymentRatePct: number;
  safetyIncidentCount: number;
  wageDisputeCount: number;
  trustScore: number; // 0 to 100
  trustTier: 'UNVERIFIED' | 'BASIC' | 'VERIFIED' | 'PREMIUM';
}

export interface SafeJourneySessionDto {
  id: string;
  workerId: string;
  origin: { latitude: number; longitude: number };
  destination: { latitude: number; longitude: number; label: string };
  expectedDurationMinutes: number;
  checkInIntervalMinutes: number;
  status: 'ACTIVE' | 'COMPLETED' | 'CANCELLED' | 'MISSED_CHECKIN';
  lastCheckInAt?: string;
  nextCheckInDueAt?: string;
  sharingToken: string;
  createdAt: string;
}

export interface EmergencyResourceDto {
  id: string;
  name: string;
  category: 'HOSPITAL' | 'POLICE_STATION' | 'FIRE_STATION' | 'LABOUR_OFFICE';
  address: string;
  phone: string;
  latitude: number;
  longitude: number;
  verifiedAt: string;
}

// ========================================================
// PHASE 11: KAAMSETU SKILLOS, LEARN & WELFARE TYPES
// ========================================================

export const CompetencyLevel = {
  BEGINNER: 'BEGINNER',
  INTERMEDIATE: 'INTERMEDIATE',
  ADVANCED: 'ADVANCED',
  MASTER: 'MASTER',
} as const;
export type CompetencyLevel = (typeof CompetencyLevel)[keyof typeof CompetencyLevel];

export const VerificationMethod = {
  SELF_DECLARED: 'SELF_DECLARED',
  EMPLOYER_ATTESTED: 'EMPLOYER_ATTESTED',
  PLATFORM_ASSESSED: 'PLATFORM_ASSESSED',
  ACCREDITED_PARTNER: 'ACCREDITED_PARTNER',
} as const;
export type VerificationMethod = (typeof VerificationMethod)[keyof typeof VerificationMethod];

export const CredentialStatus = {
  ACTIVE: 'ACTIVE',
  EXPIRED: 'EXPIRED',
  REVOKED: 'REVOKED',
  SUSPENDED: 'SUSPENDED',
} as const;
export type CredentialStatus = (typeof CredentialStatus)[keyof typeof CredentialStatus];

export const AssessmentType = {
  QUIZ: 'QUIZ',
  VOICE_INTERVIEW: 'VOICE_INTERVIEW',
  PRACTICAL_DEMO: 'PRACTICAL_DEMO',
  PORTFOLIO_REVIEW: 'PORTFOLIO_REVIEW',
} as const;
export type AssessmentType = (typeof AssessmentType)[keyof typeof AssessmentType];

export const WelfareCategory = {
  SOCIAL_SECURITY: 'SOCIAL_SECURITY',
  ACCIDENT_INSURANCE: 'ACCIDENT_INSURANCE',
  HEALTH_COVERAGE: 'HEALTH_COVERAGE',
  SKILL_DEVELOPMENT: 'SKILL_DEVELOPMENT',
  CONSTRUCTION_BOCW: 'CONSTRUCTION_BOCW',
  PENSION: 'PENSION',
} as const;
export type WelfareCategory = (typeof WelfareCategory)[keyof typeof WelfareCategory];

export interface SkillTaxonomyItemDto {
  id: string;
  industry: string;
  occupation: string;
  trade: string;
  skillName: string;
  subskills: string[];
  safetyRequirements: string[];
  multilingualLabels: {
    en: string;
    hi: string;
    kn: string;
  };
  version: number;
}

export interface WorkerSkillRecordDto {
  id: string;
  workerId: string;
  skillId: string;
  skillName: string;
  competencyLevel: CompetencyLevel;
  verificationMethod: VerificationMethod;
  yearsExperience: number;
  evidenceUrls: string[];
  attestedByEntityId?: string;
  verifiedAt?: string;
  isSelfDeclared: boolean;
}

export interface DigitalSkillPassportDto {
  passportId: string;
  workerId: string;
  fullName: string;
  photoUrl?: string;
  primaryTrade: string;
  skills: WorkerSkillRecordDto[];
  credentialsCount: number;
  totalWorkHoursVerified: number;
  safetyCertifications: string[];
  shareToken: string;
  shareExpiresAt: string;
  isSharingRevoked: boolean;
  sha256Fingerprint: string;
  updatedAt: string;
}

export interface CourseDto {
  id: string;
  title: string;
  tradeCategory: string;
  description: string;
  durationMinutes: number;
  isMicrolearning: boolean;
  languagesSupported: string[];
  modulesCount: number;
  lessonsCount: number;
  level: CompetencyLevel;
  providerName: string;
  isOfflineAvailable: boolean;
}

export interface LessonProgressDto {
  id: string;
  workerId: string;
  courseId: string;
  lessonId: string;
  isCompleted: boolean;
  scorePercent?: number;
  completedAt: string;
  syncedFromOffline: boolean;
}

export interface SkillGapAnalysisDto {
  workerId: string;
  targetTrade: string;
  currentCompetencyScore: number;
  requiredCompetencyScore: number;
  missingSkills: string[];
  recommendedCourses: Array<{ courseId: string; title: string; durationMinutes: number }>;
  careerMilestones: string[];
}

export interface TrainingCenterDto {
  id: string;
  name: string;
  organizationName: string;
  address: string;
  city: string;
  locality: string;
  latitude: number;
  longitude: number;
  tradesOffered: string[];
  contactPhone: string;
  isVerified: boolean;
}

export interface ApprenticeshipOpportunityDto {
  id: string;
  employerId: string;
  employerName: string;
  trade: string;
  title: string;
  worksiteLocation: string;
  durationMonths: number;
  stipendPaisePerMonth: number;
  mentorAssigned: string;
  positionsAvailable: number;
  positionsFilled: number;
}

export interface WelfareSchemeDto {
  id: string;
  schemeCode: string;
  name: string;
  ministryAuthority: string;
  category: WelfareCategory;
  description: string;
  officialPortalUrl: string;
  eligibilitySummary: string;
  requiredDocuments: string[];
  sourceVerifiedAt: string;
}

export interface WelfareEligibilityResultDto {
  workerId: string;
  schemeId: string;
  schemeName: string;
  isPotentiallyEligible: boolean;
  matchedCriteria: string[];
  unmetCriteria: string[];
  explanation: string;
  applicationGuidance: string;
}

// ========================================================
// PHASE 12: ENTERPRISE INTELLIGENCE & SUPERADMIN TYPES
// ========================================================

export const MetricAggregationInterval = {
  HOURLY: 'HOURLY',
  DAILY: 'DAILY',
  WEEKLY: 'WEEKLY',
  MONTHLY: 'MONTHLY',
} as const;
export type MetricAggregationInterval = (typeof MetricAggregationInterval)[keyof typeof MetricAggregationInterval];

export const AlertSeverity = {
  INFO: 'INFO',
  LOW: 'LOW',
  MEDIUM: 'MEDIUM',
  HIGH: 'HIGH',
  CRITICAL: 'CRITICAL',
} as const;
export type AlertSeverity = (typeof AlertSeverity)[keyof typeof AlertSeverity];

export const ModelDeploymentStatus = {
  DEVELOPMENT: 'DEVELOPMENT',
  VALIDATED: 'VALIDATED',
  APPROVED: 'APPROVED',
  DEPLOYED: 'DEPLOYED',
  DEPRECATED: 'DEPRECATED',
  RETIRED: 'RETIRED',
} as const;
export type ModelDeploymentStatus = (typeof ModelDeploymentStatus)[keyof typeof ModelDeploymentStatus];

export const SubscriptionTier = {
  FREE: 'FREE',
  PRO: 'PRO',
  BUSINESS: 'BUSINESS',
  ENTERPRISE: 'ENTERPRISE',
} as const;
export type SubscriptionTier = (typeof SubscriptionTier)[keyof typeof SubscriptionTier];

export interface MarketplaceOverviewMetricsDto {
  registeredWorkersCount: number;
  activeWorkersToday: number;
  availableWorkersCount: number;
  activeEmployersCount: number;
  openJobPositionsCount: number;
  filledPositionsCount: number;
  jobFillRatePct: number;
  onTimeArrivalRatePct: number;
  onTimePayoutRatePct: number;
  grossTransactionValuePaise: number;
  settledWagesPaise: number;
  averageTimeToFillMinutes: number;
  dataFreshnessTimestamp: string;
}

export interface HyperlocalLaborDemandDto {
  city: string;
  locality: string;
  trade: string;
  openPositions: number;
  availableWorkers: number;
  supplyDemandRatio: number;
  isShortage: boolean;
  medianWageObservedPaise: number;
  minimumWageStatutoryPaise: number;
  confidenceScore: number;
}

export interface DemandForecastPointDto {
  forecastDate: string;
  predictedOpenPositions: number;
  lowerConfidenceBound: number;
  upperConfidenceBound: number;
  baselineMethod: 'MOVING_AVERAGE_7D' | 'SEASONAL_EXPONENTIAL_SMOOTHING' | 'INSUFFICIENT_HISTORICAL_DATA';
  isSyntheticDemo: boolean;
}

export interface OpportunityHeatmapCellDto {
  h3IndexOrCellId: string;
  city: string;
  centroidLatitude: number;
  centroidLongitude: number;
  demandIntensity: number; // 0 to 1.0
  activeWorkersAggregated: number;
  openJobsAggregated: number;
  topTrade: string;
  isPrivacyCoarsened: boolean;
}

export interface ProviderHealthStatusDto {
  providerId: string;
  providerName: string;
  category: 'AUTH_OTP' | 'ROUTING_MAPS' | 'AI_MODELS' | 'PAYMENT_GATEWAY' | 'SMS_WHATSAPP' | 'DATABASE_REDIS';
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  latencyMs: number;
  lastCheckedAt: string;
  isSandboxMode: boolean;
}

export interface FeatureFlagDto {
  id: string;
  key: string;
  description: string;
  isEnabled: boolean;
  cityScope?: string;
  organizationScope?: string;
  rolloutPercentage: number;
  updatedAt: string;
}

export interface OperationalAlertDto {
  id: string;
  title: string;
  category: 'CAPACITY_SHORTAGE' | 'PAYMENT_RECONCILIATION' | 'PROVIDER_OUTAGE' | 'DATA_QUALITY_ANOMALY';
  severity: AlertSeverity;
  description: string;
  isAcknowledged: boolean;
  acknowledgedByUserId?: string;
  createdAt: string;
}

export interface SuperadminApprovalRequestDto {
  id: string;
  requestType: 'HIGH_IMPACT_SUSPENSION' | 'MANUAL_PAYOUT_OVERRIDE' | 'CREDENTIAL_REVOCATION' | 'PRODUCTION_FLAG_OVERRIDE';
  requestedByUserId: string;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'EXPIRED';
  reviewedByUserId?: string;
  createdAt: string;
}

export interface EnterpriseSubscriptionDto {
  organizationId: string;
  tier: SubscriptionTier;
  maxWorksitesAllowed: number;
  maxActivePostingsAllowed: number;
  advancedAnalyticsEnabled: boolean;
  status: 'ACTIVE' | 'TRIALING' | 'PAST_DUE' | 'CANCELLED';
  expiresAt: string;
}

// ========================================================
// PHASE 13: PRODUCTION ENGINEERING & DEVSECOPS TYPES
// ========================================================

export const SystemEnvironment = {
  DEVELOPMENT: 'DEVELOPMENT',
  TESTING: 'TESTING',
  STAGING: 'STAGING',
  PRODUCTION: 'PRODUCTION',
} as const;
export type SystemEnvironment = (typeof SystemEnvironment)[keyof typeof SystemEnvironment];

export const ServiceHealthState = {
  HEALTHY: 'HEALTHY',
  DEGRADED: 'DEGRADED',
  UNHEALTHY: 'UNHEALTHY',
} as const;
export type ServiceHealthState = (typeof ServiceHealthState)[keyof typeof ServiceHealthState];

export interface DetailedHealthCheckDto {
  status: ServiceHealthState;
  environment: SystemEnvironment;
  uptimeSeconds: number;
  version: string;
  gitCommitSha: string;
  components: {
    database: { status: ServiceHealthState; latencyMs: number };
    redis: { status: ServiceHealthState; latencyMs: number };
    eventQueue: { status: ServiceHealthState; pendingJobs: number };
    aiEngine: { status: ServiceHealthState; mode: 'SANDBOX' | 'LIVE' };
  };
  timestamp: string;
}

export interface SecurityAuditSummaryDto {
  environment: SystemEnvironment;
  isProductionMode: boolean;
  livePaymentsEnabled: boolean;
  strictRateLimitingEnabled: boolean;
  fourEyesApprovalEnforced: boolean;
  jwtAlgorithm: 'HS256' | 'RS256';
  dpdpPrivacyCompliant: boolean;
  auditedAt: string;
}

export interface DisasterRecoveryStatusDto {
  lastBackupTimestamp: string;
  backupStorageLocation: string;
  rpoMinutesTarget: number;
  rtoMinutesTarget: number;
  pointInTimeRecoveryEnabled: boolean;
  lastDrDrillDate: string;
  status: 'VERIFIED' | 'STALE' | 'FAILED';
}

export interface CloudFinOpsEstimateDto {
  deploymentTier: 'STAGING_PILOT' | 'PRODUCTION_GROWTH' | 'ENTERPRISE_MULTICITY';
  monthlyTotalInrPaise: number;
  breakdownInrPaise: {
    managedPostgres: number;
    managedRedis: number;
    containerCompute: number;
    objectStorageCdn: number;
    telemetryLogging: number;
  };
  currency: 'INR';
  assumptions: string[];
}

// ========================================================
// PHASE 14: STARTUP LAUNCH, PILOT & BUSINESS OPERATIONS
// ========================================================

export const PilotStatus = {
  PREPARATION: 'PREPARATION',
  RECRUITING: 'RECRUITING',
  ACTIVE: 'ACTIVE',
  PAUSED: 'PAUSED',
  COMPLETED: 'COMPLETED',
  ANALYZED: 'ANALYZED',
} as const;
export type PilotStatus = (typeof PilotStatus)[keyof typeof PilotStatus];

export const PilotCohort = {
  BENGALURU_KORAMANGALA_CONSTRUCTION: 'BENGALURU_KORAMANGALA_CONSTRUCTION',
  BENGALURU_HSR_DOMESTIC_FACILITIES: 'BENGALURU_HSR_DOMESTIC_FACILITIES',
  BENGALURU_WHITEFIELD_LOGISTICS: 'BENGALURU_WHITEFIELD_LOGISTICS',
  MUMBAI_THANE_ELECTRICAL: 'MUMBAI_THANE_ELECTRICAL',
} as const;
export type PilotCohort = (typeof PilotCohort)[keyof typeof PilotCohort];

export interface PilotProgramDto {
  id: string;
  code: string;
  name: string;
  location: string;
  cohort: PilotCohort;
  targetWorkers: number;
  enrolledWorkers: number;
  targetEmployers: number;
  enrolledEmployers: number;
  startDate: string;
  endDate: string;
  status: PilotStatus;
  leadCoordinator: string;
  notes?: string;
  metrics: {
    jobsDispatched: number;
    jobsCompleted: number;
    completionRatePercent: number;
    averageWorkerEarningsPaise: number;
    averageRating: number;
    npsScore: number;
  };
  createdAt: string;
  updatedAt: string;
}

export const SurveyRespondentType = {
  WORKER: 'WORKER',
  EMPLOYER: 'EMPLOYER',
  CONTRACTOR: 'CONTRACTOR',
  COMMUNITY_LEADER: 'COMMUNITY_LEADER',
} as const;
export type SurveyRespondentType = (typeof SurveyRespondentType)[keyof typeof SurveyRespondentType];

export interface FieldSurveyResponseDto {
  id: string;
  pilotProgramId: string;
  respondentType: SurveyRespondentType;
  respondentId?: string;
  respondentName?: string;
  primaryTrade?: string;
  languageUsed: 'hi' | 'kn' | 'en';
  easeOfUseRating: number; // 1 to 5
  wageFairnessRating: number; // 1 to 5
  safetyConfidenceRating: number; // 1 to 5
  recommendToPeer: boolean;
  dailyIncomePrePlatformPaise: number;
  dailyIncomePostPlatformPaise: number;
  reportedDisputeEncountered: boolean;
  verbatimFeedback: string;
  surveyedAt: string;
  surveyorName: string;
}

export const BusinessLeadStatus = {
  NEW_INQUIRY: 'NEW_INQUIRY',
  CONTACTED: 'CONTACTED',
  DEMO_SCHEDULED: 'DEMO_SCHEDULED',
  PILOT_COMMITTED: 'PILOT_COMMITTED',
  ACTIVE_PARTNER: 'ACTIVE_PARTNER',
  CHURNED: 'CHURNED',
} as const;
export type BusinessLeadStatus = (typeof BusinessLeadStatus)[keyof typeof BusinessLeadStatus];

export interface BusinessLeadDto {
  id: string;
  businessName: string;
  contactPerson: string;
  contactEmail: string;
  contactPhone: string;
  city: string;
  industryCategory: string;
  estimatedDailyWorkforceNeeded: number;
  tierInterest: 'STARTER_DIRECT' | 'GROWTH_CONTRACTOR' | 'ENTERPRISE_CONTROL_TOWER';
  status: BusinessLeadStatus;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

export interface LaunchChecklistItemDto {
  code: string;
  category: 'INFRASTRUCTURE' | 'SECURITY' | 'LEGAL' | 'PRODUCT' | 'OPERATIONS';
  title: string;
  description: string;
  isMandatory: boolean;
  isPassed: boolean;
  verifiedBy?: string;
  verifiedAt?: string;
  evidenceNotes?: string;
}

export interface StartupLaunchAuditDto {
  launchReadinessScorePercent: number;
  totalChecklistCount: number;
  passedChecklistCount: number;
  canInitiatePublicPilot: boolean;
  checklist: LaunchChecklistItemDto[];
  fourEyesApprovalGranted: boolean;
  leadEngineerApprover?: string;
  operationsHeadApprover?: string;
  approvedAt?: string;
}










