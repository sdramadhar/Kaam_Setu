/**
 * ShramSetu AI — Shared TypeScript Domain Types & Enums
 * (Using 'as const' standard object dictionaries for 100% native runtime compatibility)
 */

export const UserRole = {
  GUEST: 'GUEST',
  WORKER: 'WORKER',
  SKILLED_PROFESSIONAL: 'SKILLED_PROFESSIONAL',
  INDIVIDUAL_EMPLOYER: 'INDIVIDUAL_EMPLOYER',
  CONTRACTOR: 'CONTRACTOR',
  ENTERPRISE_OWNER: 'ENTERPRISE_OWNER',
  SITE_SUPERVISOR: 'SITE_SUPERVISOR',
  NGO_PARTNER: 'NGO_PARTNER',
  TRAINING_INSTITUTE: 'TRAINING_INSTITUTE',
  VERIFICATION_OFFICER: 'VERIFICATION_OFFICER',
  SAFETY_MODERATOR: 'SAFETY_MODERATOR',
  FINANCE_ADMIN: 'FINANCE_ADMIN',
  SUPER_ADMIN: 'SUPER_ADMIN',
} as const;
export type UserRole = (typeof UserRole)[keyof typeof UserRole];

export const TradeCategory = {
  MASONRY: 'MASONRY',
  CARPENTRY: 'CARPENTRY',
  PLUMBING: 'PLUMBING',
  ELECTRICAL: 'ELECTRICAL',
  PAINTING: 'PAINTING',
  WELDING: 'WELDING',
  DOMESTIC_HELP: 'DOMESTIC_HELP',
  CONSTRUCTION_LABOR: 'CONSTRUCTION_LABOR',
  GARDENING: 'GARDENING',
  FACILITY_MAINTENANCE: 'FACILITY_MAINTENANCE',
} as const;
export type TradeCategory = (typeof TradeCategory)[keyof typeof TradeCategory];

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
  fullName: string;
  avatarUrl?: string;
  preferredLanguage: SupportedLanguage;
  primaryRole: UserRole;
  isActive: boolean;
  isSuspended: boolean;
  createdAt: string;
}

export interface WorkerProfileDto {
  id: string;
  userId: string;
  headline: string;
  trades: TradeCategory[];
  experienceYears: number;
  dailyRateExpectedPaise: number; // Stored strictly in paise (e.g. 90000 = Rs 900)
  hourlyRateExpectedPaise?: number;
  serviceRadiusMeters: number;
  homeLocation?: GeoPoint;
  currentLocation?: GeoPoint;
  lastLocationUpdateAt?: string;
  isAvailableNow: boolean;
  verifiedBadge: boolean;
  averageRating: number;
  totalReviewsCount: number;
  completedJobsCount: number;
}

export interface WorksiteDto {
  id: string;
  employerId: string;
  title: string;
  addressLine: string;
  landmark?: string;
  city: string;
  state: string;
  postalCode: string;
  location: GeoPoint;
  geofenceRadiusMeters: number; // default 75m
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
