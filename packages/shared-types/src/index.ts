/**
 * Kaam Setu — Shared TypeScript Domain Types, Enums & Provider Interfaces
 * (Using 'as const' standard object dictionaries for 100% native runtime compatibility)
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
  SAFETY_MODERATOR: 'SAFETY_MODERATOR',
  FINANCE_ADMIN: 'FINANCE_ADMIN',
  CITY_ADMINISTRATOR: 'CITY_ADMINISTRATOR',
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

// Backward-compatible alias for existing imports
export const TradeCategory = SkillCategory;
export type TradeCategory = SkillCategory;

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

export const JobStatus = {
  DRAFT: 'DRAFT',
  OPEN: 'OPEN',
  MATCHING: 'MATCHING',
  DISPATCHED: 'DISPATCHED',
  IN_PROGRESS: 'IN_PROGRESS',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
  EXPIRED: 'EXPIRED',
} as const;
export type JobStatus = (typeof JobStatus)[keyof typeof JobStatus];

export const WageType = {
  DAILY: 'DAILY',
  HOURLY: 'HOURLY',
  PIECE_RATE: 'PIECE_RATE',
  CONTRACT: 'CONTRACT',
} as const;
export type WageType = (typeof WageType)[keyof typeof WageType];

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
  proficiencyLevel: 'BEGINNER' | 'INTERMEDIATE' | 'EXPERT' | 'MASTER';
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
  trade: TradeCategory;
  description: string;
  wageType: WageType;
  wageOfferedPaise: number;
  headcountRequired: number;
  headcountFilled: number;
  startDate: string;
  startTime: string;
  estimatedDurationHours: number;
  safetyGearRequired: string[];
  toolsProvided: boolean;
  status: JobStatus;
  location: GeoPoint;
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

export interface WorkAgreementDto {
  id: string;
  assignmentId: string;
  terms: {
    workerName: string;
    employerName: string;
    jobTitle: string;
    wagePaise: number;
    hoursPerDay: number;
    overtimeRatePaise: number;
    safetyEquipmentMandated: string[];
    cancellationPolicyNoticeHours: number;
  };
  sha256Checksum: string;
  workerAcceptedAt: string;
  employerAcceptedAt: string;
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
