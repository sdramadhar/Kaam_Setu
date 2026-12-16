-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "vector";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "postgis";

-- CreateExtension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- CreateEnum
CREATE TYPE "UserRole" AS ENUM ('GUEST', 'WORKER', 'SKILLED_PROFESSIONAL', 'INDIVIDUAL_EMPLOYER', 'CONTRACTOR', 'BUSINESS_EMPLOYER', 'ENTERPRISE_OWNER', 'ORGANIZATION_MANAGER', 'SITE_SUPERVISOR', 'NGO_PARTNER', 'TRAINING_PARTNER', 'SUPPORT_AGENT', 'VERIFICATION_OFFICER', 'DISPUTE_MEDIATOR', 'FINANCE_CONTROLLER', 'SYSTEM_ADMIN', 'SECURITY_AUDITOR', 'SUPER_ADMIN');

-- CreateEnum
CREATE TYPE "SkillCategory" AS ENUM ('ELECTRICIAN', 'PLUMBER', 'CARPENTER', 'MASON', 'PAINTER', 'CONSTRUCTION_HELPER', 'WELDER', 'MECHANIC', 'DRIVER', 'HOUSEKEEPING', 'GARDENER', 'SECURITY_WORKER', 'DELIVERY_WORKER', 'COOK', 'AGRICULTURAL_WORKER', 'WAREHOUSE_WORKER', 'GENERAL_LABOUR', 'TECHNICIAN');

-- CreateEnum
CREATE TYPE "AvailabilityStatus" AS ENUM ('AVAILABLE', 'UNAVAILABLE', 'BUSY', 'SCHEDULED', 'ON_BREAK');

-- CreateEnum
CREATE TYPE "VerificationStatus" AS ENUM ('NOT_SUBMITTED', 'PENDING_REVIEW', 'VERIFIED', 'REJECTED', 'EXPIRED', 'REQUIRES_ADDITIONAL_INFO');

-- CreateEnum
CREATE TYPE "OrganizationType" AS ENUM ('HOUSEHOLD', 'CONTRACTOR', 'SMALL_BUSINESS', 'ENTERPRISE', 'NGO', 'TRAINING_INSTITUTE');

-- CreateEnum
CREATE TYPE "JobStatus" AS ENUM ('DRAFT', 'PENDING_REVIEW', 'PUBLISHED', 'PAUSED', 'PARTIALLY_FILLED', 'FILLED', 'SCHEDULED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'EXPIRED', 'DISPUTED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "EmploymentType" AS ENUM ('DAILY_WAGE', 'HOURLY', 'FIXED_PRICE', 'TEMPORARY', 'PART_TIME', 'FULL_TIME', 'CONTRACT', 'PROJECT_BASED', 'EMERGENCY', 'SAME_DAY', 'RECURRING');

-- CreateEnum
CREATE TYPE "HiringUrgency" AS ENUM ('LOW', 'NORMAL', 'URGENT', 'EMERGENCY');

-- CreateEnum
CREATE TYPE "WageType" AS ENUM ('DAILY', 'HOURLY', 'FIXED_PRICE', 'PIECE_RATE', 'CONTRACT');

-- CreateEnum
CREATE TYPE "ApplicationStatus" AS ENUM ('SUBMITTED', 'UNDER_REVIEW', 'SHORTLISTED', 'OFFERED', 'ACCEPTED', 'REJECTED', 'WITHDRAWN', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BookingStatus" AS ENUM ('REQUESTED', 'PENDING_WORKER_ACCEPTANCE', 'CONFIRMED', 'REJECTED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "WorkAgreementStatus" AS ENUM ('DRAFT', 'PENDING_SIGNATURES', 'ACCEPTED', 'AMENDED', 'TERMINATED', 'FULFILLED');

-- CreateEnum
CREATE TYPE "AssignmentStatus" AS ENUM ('REQUESTED', 'OFFERED', 'ACCEPTED', 'PREPARING', 'EN_ROUTE', 'NEARBY', 'ARRIVED', 'CHECKED_IN', 'WORKING', 'COMPLETED', 'PAYMENT_PENDING', 'PAID', 'CANCELLED', 'DISPUTED');

-- CreateEnum
CREATE TYPE "PaymentStatus" AS ENUM ('CREATED', 'AUTHORIZED', 'CAPTURED', 'FAILED', 'REFUNDED');

-- CreateEnum
CREATE TYPE "NotificationType" AS ENUM ('JOB_INVITATION', 'APPLICATION_RECEIVED', 'APPLICATION_SHORTLISTED', 'OFFER_RECEIVED', 'OFFER_ACCEPTED', 'OFFER_REJECTED', 'BOOKING_CONFIRMED', 'BOOKING_CANCELLED', 'JOB_UPDATED', 'JOB_FILLED', 'AGREEMENT_CREATED', 'PAYMENT_RECEIVED', 'TRACKING_STARTED', 'TRACKING_STOPPED', 'JOURNEY_DELAYED', 'GEOFENCE_ARRIVED');

-- CreateEnum
CREATE TYPE "TravelMode" AS ENUM ('WALKING', 'BICYCLE', 'TWO_WHEELER', 'AUTO_RICKSHAW', 'CAR', 'BUS', 'METRO', 'TRANSIT');

-- CreateEnum
CREATE TYPE "JourneyState" AS ENUM ('NOT_STARTED', 'PREPARING', 'EN_ROUTE', 'NEAR_WORKSITE', 'ARRIVED', 'CHECKED_IN', 'WORKING', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "TrackingSessionStatus" AS ENUM ('INITIATED', 'ACTIVE', 'PAUSED', 'STOPPED', 'EXPIRED', 'REVOKED');

-- CreateEnum
CREATE TYPE "LocationQuality" AS ENUM ('HIGH', 'ACCEPTABLE', 'LOW', 'REJECTED_IMPLAUSIBLE');

-- CreateEnum
CREATE TYPE "AiSenderRole" AS ENUM ('USER', 'ASSISTANT', 'SYSTEM', 'TOOL');

-- CreateEnum
CREATE TYPE "ActionConfirmationStatus" AS ENUM ('PENDING', 'CONFIRMED', 'REJECTED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "RiskSignalType" AS ENUM ('DUPLICATE_JOB_POST', 'SUSPICIOUS_HIGH_WAGE', 'UNREALISTIC_HOURS', 'OFF_PLATFORM_PAYMENT_PROMPT', 'REPEATED_CANCELLATIONS', 'TELEPORT_GPS_ANOMALY', 'SUSPICIOUS_COMMUNICATION');

-- CreateEnum
CREATE TYPE "ShiftType" AS ENUM ('MORNING', 'AFTERNOON', 'EVENING', 'NIGHT', 'OVERNIGHT', 'CUSTOM', 'SPLIT', 'FLEXIBLE');

-- CreateEnum
CREATE TYPE "ShiftStatus" AS ENUM ('DRAFT', 'SCHEDULED', 'PUBLISHED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "WorkforceRequestStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'RECRUITING', 'PARTIALLY_FILLED', 'FILLED', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED', 'EXPIRED');

-- CreateEnum
CREATE TYPE "DispatchBatchStatus" AS ENUM ('CREATED', 'MATCHING', 'REVIEW_REQUIRED', 'INVITING', 'PARTIALLY_ACCEPTED', 'FULFILLED', 'FAILED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "InvitationStatus" AS ENUM ('PENDING', 'ACCEPTED', 'DECLINED', 'EXPIRED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "AttendanceState" AS ENUM ('NOT_STARTED', 'CHECK_IN_PENDING', 'CHECKED_IN', 'ON_BREAK', 'CHECK_OUT_PENDING', 'CHECKED_OUT', 'UNDER_REVIEW', 'VERIFIED', 'CORRECTION_REQUESTED', 'DISPUTED', 'FINALIZED');

-- CreateEnum
CREATE TYPE "AttendanceVerificationMethod" AS ENUM ('DYNAMIC_QR', 'GEOFENCE_GPS', 'SUPERVISOR_MANUAL', 'WORKER_SELF_DECLARATION', 'OFFLINE_SYNC');

-- CreateEnum
CREATE TYPE "TimesheetStatus" AS ENUM ('DRAFT', 'GENERATED', 'WORKER_REVIEW', 'SUPERVISOR_REVIEW', 'APPROVED', 'CORRECTION_REQUESTED', 'DISPUTED', 'FINALIZED', 'PAYROLL_READY');

-- CreateEnum
CREATE TYPE "WorkCompletionStatus" AS ENUM ('NOT_STARTED', 'IN_PROGRESS', 'COMPLETION_SUBMITTED', 'REVIEW_PENDING', 'PARTIALLY_COMPLETED', 'COMPLETED', 'DISPUTED', 'FINALIZED');

-- CreateEnum
CREATE TYPE "DisputeStatus" AS ENUM ('OPEN', 'ACKNOWLEDGED', 'UNDER_REVIEW', 'INFORMATION_REQUESTED', 'RESOLVED', 'ESCALATED', 'CLOSED');

-- CreateTable
CREATE TABLE "User" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "phoneVerifiedAt" TIMESTAMP(3),
    "email" TEXT,
    "emailVerifiedAt" TIMESTAMP(3),
    "passwordHash" TEXT,
    "fullName" TEXT NOT NULL,
    "avatarUrl" TEXT,
    "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
    "primaryRole" "UserRole" NOT NULL DEFAULT 'WORKER',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isSuspended" BOOLEAN NOT NULL DEFAULT false,
    "onboardingCompleted" BOOLEAN NOT NULL DEFAULT false,
    "onboardingStep" TEXT DEFAULT 'ROLE_SELECTION',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Role" (
    "id" TEXT NOT NULL,
    "name" "UserRole" NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Role_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Permission" (
    "id" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Permission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RolePermission" (
    "id" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "permissionId" TEXT NOT NULL,

    CONSTRAINT "RolePermission_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserRoleMapping" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "UserRoleMapping_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuthSession" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "refreshTokenHash" TEXT NOT NULL,
    "deviceInfo" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "isValid" BOOLEAN NOT NULL DEFAULT true,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AuthSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OtpChallenge" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "challengeHash" TEXT NOT NULL,
    "salt" TEXT NOT NULL,
    "purpose" TEXT NOT NULL DEFAULT 'LOGIN',
    "attemptsCount" INTEGER NOT NULL DEFAULT 0,
    "maxAttempts" INTEGER NOT NULL DEFAULT 5,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "resendUnlockAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verifiedAt" TIMESTAMP(3),

    CONSTRAINT "OtpChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserConsent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "purpose" TEXT NOT NULL,
    "isGranted" BOOLEAN NOT NULL DEFAULT true,
    "version" TEXT NOT NULL DEFAULT '1.0',
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "withdrawnAt" TIMESTAMP(3),

    CONSTRAINT "UserConsent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "headline" TEXT NOT NULL,
    "primaryOccupation" "SkillCategory" NOT NULL DEFAULT 'GENERAL_LABOUR',
    "experienceYears" DECIMAL(3,1) NOT NULL DEFAULT 1.0,
    "dailyRateExpectedPaise" INTEGER NOT NULL DEFAULT 60000,
    "hourlyRateExpectedPaise" INTEGER,
    "preferredWorkTimings" TEXT DEFAULT 'DAY',
    "serviceRadiusMeters" INTEGER NOT NULL DEFAULT 5000,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "serviceGeography" geography(Point, 4326),
    "skillCodes" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "locationConsentGranted" BOOLEAN NOT NULL DEFAULT true,
    "availabilityStatus" "AvailabilityStatus" NOT NULL DEFAULT 'AVAILABLE',
    "isAvailableNow" BOOLEAN NOT NULL DEFAULT true,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'NOT_SUBMITTED',
    "verifiedBadge" BOOLEAN NOT NULL DEFAULT false,
    "profileCompletionScore" INTEGER NOT NULL DEFAULT 40,
    "averageRating" DECIMAL(3,2) NOT NULL DEFAULT 5.0,
    "totalReviewsCount" INTEGER NOT NULL DEFAULT 0,
    "completedJobsCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Skill" (
    "id" TEXT NOT NULL,
    "code" "SkillCategory" NOT NULL,
    "categoryTag" TEXT NOT NULL,
    "minimumWageFloorPaise" INTEGER NOT NULL DEFAULT 50000,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Skill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkillTranslation" (
    "id" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "locale" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,

    CONSTRAINT "SkillTranslation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerSkill" (
    "id" TEXT NOT NULL,
    "workerProfileId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "proficiency" TEXT NOT NULL DEFAULT 'INTERMEDIATE',
    "yearsExperience" DECIMAL(3,1) NOT NULL DEFAULT 1.0,
    "isPrimary" BOOLEAN NOT NULL DEFAULT false,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkerSkill_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerExperience" (
    "id" TEXT NOT NULL,
    "workerProfileId" TEXT NOT NULL,
    "projectTitle" TEXT NOT NULL,
    "contractorName" TEXT,
    "durationMonths" INTEGER NOT NULL DEFAULT 1,
    "description" TEXT,
    "completionYear" INTEGER NOT NULL DEFAULT 2025,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkerExperience_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerCertificate" (
    "id" TEXT NOT NULL,
    "workerProfileId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "issuingAuthority" TEXT NOT NULL,
    "certificateNumber" TEXT,
    "certificateUrl" TEXT,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "issuedDate" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkerCertificate_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerAvailabilitySchedule" (
    "id" TEXT NOT NULL,
    "workerProfileId" TEXT NOT NULL,
    "dayOfWeek" INTEGER NOT NULL,
    "startTime" TEXT NOT NULL DEFAULT '08:00',
    "endTime" TEXT NOT NULL DEFAULT '18:00',
    "isAvailable" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "WorkerAvailabilitySchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerServiceArea" (
    "id" TEXT NOT NULL,
    "workerProfileId" TEXT NOT NULL,
    "localityName" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "radiusMeters" INTEGER NOT NULL DEFAULT 5000,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkerServiceArea_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmployerProfile" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "fullName" TEXT,
    "employerType" TEXT NOT NULL DEFAULT 'INDIVIDUAL',
    "businessName" TEXT,
    "organizationName" TEXT,
    "industry" TEXT,
    "city" TEXT DEFAULT 'Bengaluru',
    "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'NOT_SUBMITTED',
    "totalHiresCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmployerProfile_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Organization" (
    "id" TEXT NOT NULL,
    "ownerId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "orgType" "OrganizationType" NOT NULL DEFAULT 'SMALL_BUSINESS',
    "industry" TEXT NOT NULL DEFAULT 'Construction & Trades',
    "description" TEXT,
    "contactEmail" TEXT,
    "contactPhone" TEXT NOT NULL,
    "addressLine" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "registrationNumber" TEXT,
    "verificationStatus" "VerificationStatus" NOT NULL DEFAULT 'NOT_SUBMITTED',
    "logoUrl" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Organization_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OrganizationMember" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "roleInOrg" TEXT NOT NULL DEFAULT 'SUPERVISOR',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OrganizationMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Worksite" (
    "id" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "organizationId" TEXT,
    "title" TEXT NOT NULL,
    "addressLine" TEXT NOT NULL,
    "landmark" TEXT,
    "city" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "postalCode" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "locationGeography" geography(Point, 4326),
    "geofenceRadiusMeters" INTEGER NOT NULL DEFAULT 75,
    "supervisorName" TEXT,
    "supervisorPhone" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Worksite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Job" (
    "id" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "worksiteId" TEXT,
    "title" TEXT NOT NULL,
    "trade" "SkillCategory" NOT NULL DEFAULT 'GENERAL_LABOUR',
    "requiredSkills" "SkillCategory"[] DEFAULT ARRAY[]::"SkillCategory"[],
    "description" TEXT NOT NULL,
    "employmentType" "EmploymentType" NOT NULL DEFAULT 'DAILY_WAGE',
    "urgency" "HiringUrgency" NOT NULL DEFAULT 'NORMAL',
    "wageType" "WageType" NOT NULL DEFAULT 'DAILY',
    "wageOfferedPaise" INTEGER NOT NULL,
    "overtimePolicy" TEXT,
    "paymentTerms" TEXT NOT NULL DEFAULT 'SAME_DAY_UPI',
    "headcountRequired" INTEGER NOT NULL DEFAULT 1,
    "headcountFilled" INTEGER NOT NULL DEFAULT 0,
    "startDate" TIMESTAMP(3) NOT NULL,
    "endDate" TIMESTAMP(3),
    "startTime" TEXT NOT NULL,
    "estimatedDurationHours" DECIMAL(4,1) NOT NULL DEFAULT 8.0,
    "transportProvided" BOOLEAN NOT NULL DEFAULT false,
    "foodProvided" BOOLEAN NOT NULL DEFAULT false,
    "accommodationProvided" BOOLEAN NOT NULL DEFAULT false,
    "safetyGearRequired" TEXT[],
    "toolsProvided" BOOLEAN NOT NULL DEFAULT false,
    "physicalRequirements" TEXT[],
    "cancellationNoticeHours" INTEGER NOT NULL DEFAULT 4,
    "status" "JobStatus" NOT NULL DEFAULT 'PUBLISHED',
    "addressLine" TEXT NOT NULL DEFAULT '',
    "city" TEXT NOT NULL DEFAULT 'Bengaluru',
    "landmark" TEXT,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "locationGeography" geography(Point, 4326),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Job_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobApplication" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "status" "ApplicationStatus" NOT NULL DEFAULT 'SUBMITTED',
    "expectedWagePaise" INTEGER,
    "workerNote" TEXT,
    "appliedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "shortlistedAt" TIMESTAMP(3),
    "reviewedAt" TIMESTAMP(3),
    "rejectionReason" TEXT,

    CONSTRAINT "JobApplication_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobInvitation" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobOffer" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "offeredWagePaise" INTEGER NOT NULL,
    "counterWagePaise" INTEGER,
    "lastNegotiatedBy" TEXT NOT NULL DEFAULT 'EMPLOYER',
    "negotiationCount" INTEGER NOT NULL DEFAULT 1,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "note" TEXT,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "JobOffer_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OfferNegotiation" (
    "id" TEXT NOT NULL,
    "offerId" TEXT NOT NULL,
    "actorRole" TEXT NOT NULL,
    "wagePaise" INTEGER NOT NULL,
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OfferNegotiation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Booking" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "status" "BookingStatus" NOT NULL DEFAULT 'REQUESTED',
    "idempotencyKey" TEXT NOT NULL,
    "agreedWagePaise" INTEGER NOT NULL,
    "assignmentId" TEXT,
    "slotStartTime" TIMESTAMP(3) NOT NULL,
    "slotEndTime" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "confirmedAt" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "cancellationReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Booking_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkAgreement" (
    "id" TEXT NOT NULL,
    "bookingId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "workerName" TEXT NOT NULL,
    "employerName" TEXT NOT NULL,
    "jobTitle" TEXT NOT NULL,
    "worksiteAddress" TEXT NOT NULL,
    "agreedWagePaise" INTEGER NOT NULL,
    "wageType" "WageType" NOT NULL DEFAULT 'DAILY',
    "hoursPerDay" INTEGER NOT NULL DEFAULT 8,
    "overtimeRatePaise" INTEGER NOT NULL DEFAULT 0,
    "safetyEquipmentMandated" TEXT[],
    "toolsProvided" BOOLEAN NOT NULL DEFAULT false,
    "transportProvided" BOOLEAN NOT NULL DEFAULT false,
    "cancellationNoticeHours" INTEGER NOT NULL DEFAULT 4,
    "sha256Checksum" TEXT NOT NULL,
    "version" INTEGER NOT NULL DEFAULT 1,
    "status" "WorkAgreementStatus" NOT NULL DEFAULT 'ACCEPTED',
    "workerAcceptedAt" TIMESTAMP(3),
    "employerAcceptedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkAgreement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrewRequirement" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "trade" "SkillCategory" NOT NULL,
    "headcountNeeded" INTEGER NOT NULL DEFAULT 1,
    "headcountFilled" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CrewRequirement_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CrewMember" (
    "id" TEXT NOT NULL,
    "crewRequirementId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "assignedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CrewMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedJob" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedJob_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedWorker" (
    "id" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SavedWorker_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerShortlist" (
    "id" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkerShortlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "recipientId" TEXT NOT NULL,
    "type" "NotificationType" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "metadata" JSONB,
    "isRead" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JobActivityLog" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "actorId" TEXT NOT NULL,
    "fromState" "JobStatus" NOT NULL,
    "toState" "JobStatus" NOT NULL,
    "reason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JobActivityLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Assignment" (
    "id" TEXT NOT NULL,
    "jobId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "status" "AssignmentStatus" NOT NULL DEFAULT 'ACCEPTED',
    "agreedWagePaise" INTEGER NOT NULL,
    "trackingConsentGranted" BOOLEAN NOT NULL DEFAULT false,
    "startedAt" TIMESTAMP(3),
    "arrivedAt" TIMESTAMP(3),
    "checkedInAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Assignment_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationRequest" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "requestType" TEXT NOT NULL,
    "status" "VerificationStatus" NOT NULL DEFAULT 'PENDING_REVIEW',
    "rejectionReason" TEXT,
    "reviewedByAdminId" TEXT,
    "reviewedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VerificationRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VerificationDocument" (
    "id" TEXT NOT NULL,
    "verificationRequestId" TEXT NOT NULL,
    "documentType" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationDocument_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ProfileMedia" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "mediaType" TEXT NOT NULL,
    "fileUrl" TEXT NOT NULL,
    "fileSize" INTEGER NOT NULL,
    "mimeType" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ProfileMedia_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmergencyContact" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmergencyContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserPreference" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "enableSmsAlerts" BOOLEAN NOT NULL DEFAULT true,
    "enableVoiceAlerts" BOOLEAN NOT NULL DEFAULT true,
    "enableWhatsAppAlerts" BOOLEAN NOT NULL DEFAULT true,
    "largeTextMode" BOOLEAN NOT NULL DEFAULT false,
    "highContrastMode" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserPreference_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AuditLog" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "action" TEXT NOT NULL,
    "entityType" TEXT NOT NULL,
    "entityId" TEXT NOT NULL,
    "metadata" JSONB,
    "ipAddress" TEXT,
    "userAgent" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AuditLog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "TrackingSession" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "status" "TrackingSessionStatus" NOT NULL DEFAULT 'INITIATED',
    "travelMode" "TravelMode" NOT NULL DEFAULT 'TWO_WHEELER',
    "consentGranted" BOOLEAN NOT NULL DEFAULT true,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "pausedAt" TIMESTAMP(3),
    "resumedAt" TIMESTAMP(3),
    "stoppedAt" TIMESTAMP(3),
    "totalDistanceTraveledMeters" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "TrackingSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LocationTelemetry" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "accuracyMeters" DOUBLE PRECISION NOT NULL,
    "speedMps" DOUBLE PRECISION,
    "headingDegrees" DOUBLE PRECISION,
    "altitudeMeters" DOUBLE PRECISION,
    "sequenceNumber" INTEGER NOT NULL DEFAULT 0,
    "quality" "LocationQuality" NOT NULL DEFAULT 'HIGH',
    "recordedAt" TIMESTAMP(3) NOT NULL,
    "receivedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LocationTelemetry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Journey" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "worksiteId" TEXT NOT NULL,
    "state" "JourneyState" NOT NULL DEFAULT 'NOT_STARTED',
    "travelMode" "TravelMode" NOT NULL DEFAULT 'TWO_WHEELER',
    "originLatitude" DOUBLE PRECISION NOT NULL,
    "originLongitude" DOUBLE PRECISION NOT NULL,
    "destinationLatitude" DOUBLE PRECISION NOT NULL,
    "destinationLongitude" DOUBLE PRECISION NOT NULL,
    "distanceMeters" INTEGER NOT NULL,
    "durationSeconds" INTEGER NOT NULL,
    "startedAt" TIMESTAMP(3),
    "arrivedAt" TIMESTAMP(3),
    "completedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Journey_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "JourneyEvent" (
    "id" TEXT NOT NULL,
    "journeyId" TEXT NOT NULL,
    "fromState" "JourneyState" NOT NULL,
    "toState" "JourneyState" NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "reason" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "JourneyEvent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmergencySharingSession" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "contactPhone" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EmergencySharingSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OfflineBreadcrumb" (
    "id" TEXT NOT NULL,
    "sessionId" TEXT NOT NULL,
    "sequenceNumber" INTEGER NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "accuracyMeters" DOUBLE PRECISION NOT NULL,
    "deviceTimestamp" TIMESTAMP(3) NOT NULL,
    "isSynced" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OfflineBreadcrumb_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiConversation" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT,
    "language" TEXT NOT NULL DEFAULT 'hi-IN',
    "contextJobId" TEXT,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiConversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiMessage" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderRole" "AiSenderRole" NOT NULL,
    "content" TEXT NOT NULL,
    "language" TEXT NOT NULL DEFAULT 'hi-IN',
    "audioUrl" TEXT,
    "toolCalls" JSONB,
    "actionToken" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AiActionConfirmation" (
    "id" TEXT NOT NULL,
    "token" TEXT NOT NULL,
    "messageId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "toolName" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "parameters" JSONB NOT NULL,
    "status" "ActionConfirmationStatus" NOT NULL DEFAULT 'PENDING',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AiActionConfirmation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkillPassport" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "primaryTrade" "SkillCategory" NOT NULL,
    "shareToken" TEXT NOT NULL,
    "shareExpiresAt" TIMESTAMP(3) NOT NULL,
    "safetyScore" INTEGER NOT NULL DEFAULT 95,
    "attendanceRatePct" INTEGER NOT NULL DEFAULT 98,
    "completedJobsCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SkillPassport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkillCredential" (
    "id" TEXT NOT NULL,
    "passportId" TEXT NOT NULL,
    "skillCode" "SkillCategory" NOT NULL,
    "proficiencyLevel" TEXT NOT NULL DEFAULT 'INTERMEDIATE',
    "issuer" TEXT NOT NULL,
    "verifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SkillCredential_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WageIntelligenceRecord" (
    "id" TEXT NOT NULL,
    "tradeCategory" "SkillCategory" NOT NULL,
    "locality" TEXT NOT NULL,
    "city" TEXT NOT NULL DEFAULT 'Bengaluru',
    "sampleSize" INTEGER NOT NULL,
    "percentile25Paise" INTEGER NOT NULL,
    "medianPaise" INTEGER NOT NULL,
    "percentile75Paise" INTEGER NOT NULL,
    "statutoryFloorPaise" INTEGER NOT NULL,
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WageIntelligenceRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DemandForecastRecord" (
    "id" TEXT NOT NULL,
    "locality" TEXT NOT NULL,
    "city" TEXT NOT NULL DEFAULT 'Bengaluru',
    "tradeCategory" "SkillCategory" NOT NULL,
    "timeframe" TEXT NOT NULL DEFAULT 'NEXT_7_DAYS',
    "forecastedDemandIndex" INTEGER NOT NULL,
    "historicalDemandIndex" INTEGER NOT NULL,
    "trend" TEXT NOT NULL DEFAULT 'STABLE',
    "confidenceScore" DOUBLE PRECISION NOT NULL DEFAULT 0.85,
    "isSufficientData" BOOLEAN NOT NULL DEFAULT true,
    "recommendedWorkerCount" INTEGER NOT NULL DEFAULT 5,
    "calculatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DemandForecastRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RiskSignalRecord" (
    "id" TEXT NOT NULL,
    "targetId" TEXT NOT NULL,
    "targetType" TEXT NOT NULL,
    "signalType" "RiskSignalType" NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "details" TEXT NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "RiskSignalRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnterpriseOrganizationMember" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'WORKFORCE_MANAGER',
    "assignedWorksiteIds" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EnterpriseOrganizationMember_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnterpriseWorksite" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "worksiteCode" TEXT,
    "name" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL DEFAULT 'Bengaluru',
    "state" TEXT NOT NULL DEFAULT 'Karnataka',
    "postalCode" TEXT NOT NULL DEFAULT '560001',
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "geofenceRadiusMeters" INTEGER NOT NULL DEFAULT 75,
    "maxCapacity" INTEGER NOT NULL DEFAULT 50,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EnterpriseWorksite_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkforceRequest" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "worksiteId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "status" "WorkforceRequestStatus" NOT NULL DEFAULT 'DRAFT',
    "shiftDate" TIMESTAMP(3) NOT NULL,
    "shiftStartTime" TEXT NOT NULL,
    "shiftEndTime" TEXT NOT NULL,
    "reportingTime" TEXT NOT NULL,
    "hiringDeadline" TIMESTAMP(3) NOT NULL,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "totalWorkersRequired" INTEGER NOT NULL DEFAULT 1,
    "totalWorkersFilled" INTEGER NOT NULL DEFAULT 0,
    "totalBudgetPaise" BIGINT NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkforceRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkforceRequestItem" (
    "id" TEXT NOT NULL,
    "requestId" TEXT NOT NULL,
    "trade" "SkillCategory" NOT NULL,
    "countRequired" INTEGER NOT NULL,
    "countFilled" INTEGER NOT NULL DEFAULT 0,
    "dailyRatePaise" INTEGER NOT NULL,
    "preferredProficiency" TEXT NOT NULL DEFAULT 'INTERMEDIATE',

    CONSTRAINT "WorkforceRequestItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShiftSchedule" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "worksiteId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "shiftType" "ShiftType" NOT NULL DEFAULT 'MORNING',
    "date" TIMESTAMP(3) NOT NULL,
    "startTime" TEXT NOT NULL,
    "endTime" TEXT NOT NULL,
    "timezone" TEXT NOT NULL DEFAULT 'Asia/Kolkata',
    "breakDurationMinutes" INTEGER NOT NULL DEFAULT 60,
    "requiredHeadcount" INTEGER NOT NULL DEFAULT 1,
    "assignedHeadcount" INTEGER NOT NULL DEFAULT 0,
    "supervisorId" TEXT,
    "status" "ShiftStatus" NOT NULL DEFAULT 'SCHEDULED',
    "isOvernight" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShiftSchedule_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DispatchBatch" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "workforceRequestId" TEXT NOT NULL,
    "status" "DispatchBatchStatus" NOT NULL DEFAULT 'CREATED',
    "invitationsCount" INTEGER NOT NULL DEFAULT 0,
    "acceptedCount" INTEGER NOT NULL DEFAULT 0,
    "declinedCount" INTEGER NOT NULL DEFAULT 0,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DispatchBatch_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DispatchInvitation" (
    "id" TEXT NOT NULL,
    "batchId" TEXT NOT NULL,
    "workforceRequestId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "trade" "SkillCategory" NOT NULL,
    "offeredDailyWagePaise" INTEGER NOT NULL,
    "status" "InvitationStatus" NOT NULL DEFAULT 'PENDING',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "sentAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "respondedAt" TIMESTAMP(3),

    CONSTRAINT "DispatchInvitation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkforceWaitlist" (
    "id" TEXT NOT NULL,
    "workforceRequestId" TEXT NOT NULL,
    "shiftId" TEXT,
    "workerId" TEXT NOT NULL,
    "trade" "SkillCategory" NOT NULL,
    "reliabilityScore" DOUBLE PRECISION NOT NULL DEFAULT 0.9,
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',

    CONSTRAINT "WorkforceWaitlist_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkforceSimulation" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "demandSurgePct" DOUBLE PRECISION NOT NULL,
    "absenteeismRatePct" DOUBLE PRECISION NOT NULL,
    "projectedCostPaise" BIGINT NOT NULL,
    "isFeasible" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkforceSimulation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttendanceSession" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "shiftId" TEXT,
    "worksiteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "state" "AttendanceState" NOT NULL DEFAULT 'NOT_STARTED',
    "checkInTimestamp" TIMESTAMP(3),
    "checkInMethod" "AttendanceVerificationMethod",
    "checkOutTimestamp" TIMESTAMP(3),
    "checkOutMethod" "AttendanceVerificationMethod",
    "breakDurationMinutes" INTEGER NOT NULL DEFAULT 0,
    "totalWorkingMinutes" INTEGER NOT NULL DEFAULT 0,
    "overtimeMinutes" INTEGER NOT NULL DEFAULT 0,
    "isVerified" BOOLEAN NOT NULL DEFAULT false,
    "isDisputed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AttendanceSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BreakSession" (
    "id" TEXT NOT NULL,
    "attendanceSessionId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "startTime" TIMESTAMP(3) NOT NULL,
    "endTime" TIMESTAMP(3),
    "durationMinutes" INTEGER NOT NULL DEFAULT 0,
    "isPaid" BOOLEAN NOT NULL DEFAULT false,
    "reason" TEXT,

    CONSTRAINT "BreakSession_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QRChallenge" (
    "id" TEXT NOT NULL,
    "worksiteId" TEXT NOT NULL,
    "shiftId" TEXT,
    "action" TEXT NOT NULL DEFAULT 'CHECK_IN',
    "nonce" TEXT NOT NULL,
    "signature" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QRChallenge_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "QRRedemption" (
    "id" TEXT NOT NULL,
    "challengeId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "redeemedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "QRRedemption_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Timesheet" (
    "id" TEXT NOT NULL,
    "attendanceSessionId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "worksiteId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "shiftDate" TIMESTAMP(3) NOT NULL,
    "regularMinutes" INTEGER NOT NULL DEFAULT 0,
    "overtimeMinutes" INTEGER NOT NULL DEFAULT 0,
    "unpaidBreakMinutes" INTEGER NOT NULL DEFAULT 0,
    "paidBreakMinutes" INTEGER NOT NULL DEFAULT 0,
    "baseWagePaise" INTEGER NOT NULL DEFAULT 0,
    "overtimeWagePaise" INTEGER NOT NULL DEFAULT 0,
    "allowancePaise" INTEGER NOT NULL DEFAULT 0,
    "grossEarnedPaise" INTEGER NOT NULL DEFAULT 0,
    "netPayablePaise" INTEGER NOT NULL DEFAULT 0,
    "status" "TimesheetStatus" NOT NULL DEFAULT 'DRAFT',
    "version" INTEGER NOT NULL DEFAULT 1,
    "approvedBy" TEXT,
    "approvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Timesheet_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttendanceCorrection" (
    "id" TEXT NOT NULL,
    "attendanceSessionId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "proposedCheckIn" TIMESTAMP(3),
    "proposedCheckOut" TIMESTAMP(3),
    "proposedBreakMinutes" INTEGER,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reviewerId" TEXT,
    "reviewerNotes" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "AttendanceCorrection_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AttendanceDispute" (
    "id" TEXT NOT NULL,
    "attendanceSessionId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "disputeType" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "disputedAmountPaise" INTEGER NOT NULL DEFAULT 0,
    "status" "DisputeStatus" NOT NULL DEFAULT 'OPEN',
    "resolutionNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AttendanceDispute_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkCompletionDeclaration" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "worksiteId" TEXT NOT NULL,
    "status" "WorkCompletionStatus" NOT NULL DEFAULT 'NOT_STARTED',
    "completionNotes" TEXT NOT NULL,
    "evidencePhotosCount" INTEGER NOT NULL DEFAULT 0,
    "supervisorSignOff" BOOLEAN NOT NULL DEFAULT false,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "signedOffAt" TIMESTAMP(3),

    CONSTRAINT "WorkCompletionDeclaration_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayrollPreparation" (
    "id" TEXT NOT NULL,
    "timesheetId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "grossEarnedPaise" INTEGER NOT NULL,
    "deductionsPaise" INTEGER NOT NULL DEFAULT 0,
    "netPayablePaise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "isLocked" BOOLEAN NOT NULL DEFAULT true,
    "idempotencyKey" TEXT NOT NULL,
    "preparedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PayrollPreparation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PaymentOrder" (
    "id" TEXT NOT NULL,
    "orderReference" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "organizationId" TEXT,
    "wageObligationId" TEXT,
    "timesheetId" TEXT,
    "amountPaise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "provider" TEXT NOT NULL DEFAULT 'SANDBOX',
    "providerOrderId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'CREATED',
    "upiPaymentLink" TEXT,
    "qrPayload" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PaymentOrder_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PayoutBeneficiary" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "accountType" TEXT NOT NULL DEFAULT 'BANK_ACCOUNT',
    "maskedAccountNumber" TEXT NOT NULL,
    "ifscOrRouting" TEXT,
    "beneficiaryName" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'VERIFIED',
    "providerBeneficiaryId" TEXT,
    "isDefault" BOOLEAN NOT NULL DEFAULT true,
    "coolingPeriodEndsAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PayoutBeneficiary_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerPayoutRequest" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "timesheetId" TEXT NOT NULL,
    "wageObligationId" TEXT NOT NULL,
    "beneficiaryId" TEXT NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "provider" TEXT NOT NULL DEFAULT 'SANDBOX',
    "providerPayoutId" TEXT,
    "failureReason" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "succeededAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkerPayoutRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WageObligation" (
    "id" TEXT NOT NULL,
    "timesheetId" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "organizationId" TEXT,
    "grossAmountPaise" INTEGER NOT NULL,
    "deductionsPaise" INTEGER NOT NULL DEFAULT 0,
    "netPayablePaise" INTEGER NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "protectionStatus" TEXT NOT NULL DEFAULT 'FUNDED_IN_PROTECTION',
    "isFunded" BOOLEAN NOT NULL DEFAULT true,
    "fundingReference" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WageObligation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LedgerAccount" (
    "id" TEXT NOT NULL,
    "accountCode" TEXT NOT NULL,
    "accountName" TEXT NOT NULL,
    "accountType" TEXT NOT NULL,
    "currency" TEXT NOT NULL DEFAULT 'INR',
    "balancePaise" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LedgerAccount_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LedgerJournal" (
    "id" TEXT NOT NULL,
    "journalReference" TEXT NOT NULL,
    "sourceEvent" TEXT NOT NULL,
    "sourceReferenceId" TEXT NOT NULL,
    "totalDebitPaise" INTEGER NOT NULL,
    "totalCreditPaise" INTEGER NOT NULL,
    "isBalanced" BOOLEAN NOT NULL DEFAULT true,
    "isImmutable" BOOLEAN NOT NULL DEFAULT true,
    "reversalOfJournalId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LedgerJournal_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LedgerEntry" (
    "id" TEXT NOT NULL,
    "journalId" TEXT NOT NULL,
    "accountId" TEXT NOT NULL,
    "accountCode" TEXT NOT NULL,
    "direction" TEXT NOT NULL,
    "amountPaise" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LedgerEntry_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DigitalWageReceipt" (
    "id" TEXT NOT NULL,
    "receiptNumber" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "workerName" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "employerName" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "timesheetId" TEXT NOT NULL,
    "payoutId" TEXT NOT NULL,
    "workPeriodStart" TEXT NOT NULL,
    "workPeriodEnd" TEXT NOT NULL,
    "regularWagesPaise" INTEGER NOT NULL,
    "overtimeWagesPaise" INTEGER NOT NULL,
    "allowancesPaise" INTEGER NOT NULL,
    "grossEarnedPaise" INTEGER NOT NULL,
    "deductionsPaise" INTEGER NOT NULL,
    "netPaidPaise" INTEGER NOT NULL,
    "maskedDestination" TEXT NOT NULL,
    "providerTxRef" TEXT NOT NULL,
    "paidAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "verificationHash" TEXT NOT NULL,

    CONSTRAINT "DigitalWageReceipt_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FinancialReconciliationCase" (
    "id" TEXT NOT NULL,
    "orderId" TEXT,
    "payoutId" TEXT,
    "providerReference" TEXT,
    "expectedAmountPaise" INTEGER NOT NULL,
    "recordedAmountPaise" INTEGER NOT NULL,
    "discrepancyPaise" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "notes" TEXT,
    "resolvedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "FinancialReconciliationCase_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Conversation" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'DIRECT',
    "title" TEXT,
    "assignmentId" TEXT,
    "worksiteId" TEXT,
    "organizationId" TEXT,
    "participantUserIds" TEXT[],
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "lastMessagePreview" TEXT,
    "lastMessageTimestamp" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Conversation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ChatMessage" (
    "id" TEXT NOT NULL,
    "conversationId" TEXT NOT NULL,
    "senderUserId" TEXT NOT NULL,
    "senderName" TEXT NOT NULL,
    "type" TEXT NOT NULL DEFAULT 'TEXT',
    "textContent" TEXT,
    "originalLanguage" TEXT NOT NULL DEFAULT 'en',
    "voiceMediaUrl" TEXT,
    "voiceDurationSeconds" INTEGER,
    "voiceTranscript" TEXT,
    "deliveryStatus" TEXT NOT NULL DEFAULT 'SENT',
    "idempotencyKey" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "deliveredAt" TIMESTAMP(3),
    "readAt" TIMESTAMP(3),

    CONSTRAINT "ChatMessage_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkflowDefinition" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "triggerEvent" TEXT NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "WorkflowDefinition_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkflowExecution" (
    "id" TEXT NOT NULL,
    "workflowId" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'SCHEDULED',
    "executedActionsCount" INTEGER NOT NULL DEFAULT 0,
    "failureReason" TEXT,
    "idempotencyKey" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "WorkflowExecution_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SupportTicket" (
    "id" TEXT NOT NULL,
    "ticketNumber" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "raisedByUserId" TEXT NOT NULL,
    "assignedSupportAgentId" TEXT,
    "priority" TEXT NOT NULL DEFAULT 'NORMAL',
    "status" TEXT NOT NULL DEFAULT 'OPEN',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "SupportTicket_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CommunicationConsent" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "whatsappOptIn" BOOLEAN NOT NULL DEFAULT false,
    "smsOptIn" BOOLEAN NOT NULL DEFAULT true,
    "emailOptIn" BOOLEAN NOT NULL DEFAULT true,
    "pushOptIn" BOOLEAN NOT NULL DEFAULT true,
    "voiceTranscriptionConsent" BOOLEAN NOT NULL DEFAULT true,
    "locationSharingConsent" BOOLEAN NOT NULL DEFAULT true,
    "marketingOptIn" BOOLEAN NOT NULL DEFAULT false,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CommunicationConsent_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyEmergencyContact" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "contactName" TEXT NOT NULL,
    "relationship" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "preferredLanguage" TEXT NOT NULL DEFAULT 'en',
    "priorityOrder" INTEGER NOT NULL DEFAULT 1,
    "isConfirmed" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SafetyEmergencyContact_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmergencyIncident" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "workerName" TEXT NOT NULL,
    "assignmentId" TEXT,
    "worksiteId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'ACTIVATED',
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "accuracyMeters" DOUBLE PRECISION,
    "sharingToken" TEXT NOT NULL,
    "sharingExpiresAt" TIMESTAMP(3) NOT NULL,
    "isSharingRevoked" BOOLEAN NOT NULL DEFAULT false,
    "contactsAlertedCount" INTEGER NOT NULL DEFAULT 0,
    "contactsAckCount" INTEGER NOT NULL DEFAULT 0,
    "resolutionNotes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "EmergencyIncident_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorksiteHazardReport" (
    "id" TEXT NOT NULL,
    "worksiteId" TEXT NOT NULL,
    "reporterUserId" TEXT NOT NULL,
    "isConfidential" BOOLEAN NOT NULL DEFAULT false,
    "hazardType" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "description" TEXT NOT NULL,
    "voiceNoteUrl" TEXT,
    "isResolved" BOOLEAN NOT NULL DEFAULT false,
    "correctiveAction" TEXT,
    "reportedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "resolvedAt" TIMESTAMP(3),

    CONSTRAINT "WorksiteHazardReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyChecklistResponse" (
    "id" TEXT NOT NULL,
    "assignmentId" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "worksiteId" TEXT NOT NULL,
    "checklistVersion" INTEGER NOT NULL DEFAULT 1,
    "allPpeAvailable" BOOLEAN NOT NULL DEFAULT true,
    "notes" TEXT,
    "submittedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SafetyChecklistResponse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SafetyIncidentReport" (
    "id" TEXT NOT NULL,
    "caseNumber" TEXT NOT NULL,
    "reporterUserId" TEXT NOT NULL,
    "isConfidential" BOOLEAN NOT NULL DEFAULT true,
    "category" TEXT NOT NULL,
    "subject" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "assignmentId" TEXT,
    "status" TEXT NOT NULL DEFAULT 'SUBMITTED',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SafetyIncidentReport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EmployerTrustRecord" (
    "id" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "organizationId" TEXT,
    "verificationStatus" TEXT NOT NULL DEFAULT 'UNVERIFIED',
    "completedJobsCount" INTEGER NOT NULL DEFAULT 0,
    "onTimePaymentRatePct" DOUBLE PRECISION NOT NULL DEFAULT 100.0,
    "trustScore" INTEGER NOT NULL DEFAULT 75,
    "trustTier" TEXT NOT NULL DEFAULT 'BASIC',
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "EmployerTrustRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SkillTaxonomyItem" (
    "id" TEXT NOT NULL,
    "industry" TEXT NOT NULL,
    "occupation" TEXT NOT NULL,
    "trade" TEXT NOT NULL,
    "skillName" TEXT NOT NULL,
    "subskills" TEXT[],
    "safetyRequirements" TEXT[],
    "version" INTEGER NOT NULL DEFAULT 1,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "SkillTaxonomyItem_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WorkerSkillRecord" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "skillId" TEXT NOT NULL,
    "skillName" TEXT NOT NULL,
    "competencyLevel" TEXT NOT NULL DEFAULT 'INTERMEDIATE',
    "verificationMethod" TEXT NOT NULL DEFAULT 'SELF_DECLARED',
    "yearsExperience" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "evidenceUrls" TEXT[],
    "attestedByEntityId" TEXT,
    "verifiedAt" TIMESTAMP(3),
    "isSelfDeclared" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WorkerSkillRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DigitalSkillPassport" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "primaryTrade" TEXT NOT NULL,
    "totalHoursVerified" INTEGER NOT NULL DEFAULT 0,
    "shareToken" TEXT NOT NULL,
    "shareExpiresAt" TIMESTAMP(3) NOT NULL,
    "isSharingRevoked" BOOLEAN NOT NULL DEFAULT false,
    "sha256Fingerprint" TEXT NOT NULL,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "DigitalSkillPassport_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LearningCourse" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "tradeCategory" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "durationMinutes" INTEGER NOT NULL DEFAULT 30,
    "isMicrolearning" BOOLEAN NOT NULL DEFAULT true,
    "level" TEXT NOT NULL DEFAULT 'INTERMEDIATE',
    "providerName" TEXT NOT NULL DEFAULT 'KaamSetu Academy',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "LearningCourse_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LessonEnrollmentProgress" (
    "id" TEXT NOT NULL,
    "workerId" TEXT NOT NULL,
    "courseId" TEXT NOT NULL,
    "lessonId" TEXT NOT NULL,
    "isCompleted" BOOLEAN NOT NULL DEFAULT false,
    "scorePercent" DOUBLE PRECISION,
    "completedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "syncedFromOffline" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "LessonEnrollmentProgress_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VocationalTrainingCenter" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "organizationName" TEXT NOT NULL,
    "address" TEXT NOT NULL,
    "city" TEXT NOT NULL,
    "locality" TEXT NOT NULL,
    "latitude" DOUBLE PRECISION NOT NULL,
    "longitude" DOUBLE PRECISION NOT NULL,
    "tradesOffered" TEXT[],
    "contactPhone" TEXT NOT NULL,
    "isVerified" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VocationalTrainingCenter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ApprenticeshipListing" (
    "id" TEXT NOT NULL,
    "employerId" TEXT NOT NULL,
    "employerName" TEXT NOT NULL,
    "trade" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "worksiteLocation" TEXT NOT NULL,
    "durationMonths" INTEGER NOT NULL DEFAULT 6,
    "stipendPaisePerMonth" INTEGER NOT NULL DEFAULT 1200000,
    "positionsAvailable" INTEGER NOT NULL DEFAULT 5,
    "positionsFilled" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ApprenticeshipListing_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "WelfareSchemeCatalog" (
    "id" TEXT NOT NULL,
    "schemeCode" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "ministryAuthority" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "officialPortalUrl" TEXT NOT NULL,
    "eligibilitySummary" TEXT NOT NULL,
    "sourceVerifiedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "WelfareSchemeCatalog_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AnalyticsMetricObservation" (
    "id" TEXT NOT NULL,
    "metricKey" TEXT NOT NULL,
    "metricValue" DOUBLE PRECISION NOT NULL,
    "interval" TEXT NOT NULL DEFAULT 'DAILY',
    "city" TEXT,
    "trade" TEXT,
    "organizationId" TEXT,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AnalyticsMetricObservation_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "OperationalAlert" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "category" TEXT NOT NULL,
    "severity" TEXT NOT NULL DEFAULT 'MEDIUM',
    "description" TEXT NOT NULL,
    "isAcknowledged" BOOLEAN NOT NULL DEFAULT false,
    "acknowledgedBy" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "OperationalAlert_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "FeatureFlagRecord" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "cityScope" TEXT,
    "organizationScope" TEXT,
    "rolloutPercentage" INTEGER NOT NULL DEFAULT 100,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "FeatureFlagRecord_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SuperadminApprovalRequest" (
    "id" TEXT NOT NULL,
    "requestType" TEXT NOT NULL,
    "requestedByUserId" TEXT NOT NULL,
    "reason" TEXT NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'PENDING',
    "reviewedByUserId" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SuperadminApprovalRequest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "EnterpriseWorkforcePlan" (
    "id" TEXT NOT NULL,
    "organizationId" TEXT NOT NULL,
    "projectName" TEXT NOT NULL,
    "targetStartDate" TIMESTAMP(3) NOT NULL,
    "targetEndDate" TIMESTAMP(3) NOT NULL,
    "budgetPaise" INTEGER NOT NULL,
    "status" TEXT NOT NULL DEFAULT 'ACTIVE',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "EnterpriseWorkforcePlan_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "AdministratorAccount" (
    "id" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "role" TEXT NOT NULL DEFAULT 'SUPERADMIN',
    "passwordHash" TEXT NOT NULL,
    "salt" TEXT NOT NULL,
    "mfaEnabled" BOOLEAN NOT NULL DEFAULT false,
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "isSuspended" BOOLEAN NOT NULL DEFAULT false,
    "lastLoginAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AdministratorAccount_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_phoneNumber_key" ON "User"("phoneNumber");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE UNIQUE INDEX "Role_name_key" ON "Role"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Permission_code_key" ON "Permission"("code");

-- CreateIndex
CREATE UNIQUE INDEX "RolePermission_roleId_permissionId_key" ON "RolePermission"("roleId", "permissionId");

-- CreateIndex
CREATE UNIQUE INDEX "UserRoleMapping_userId_roleId_key" ON "UserRoleMapping"("userId", "roleId");

-- CreateIndex
CREATE INDEX "AuthSession_userId_isValid_idx" ON "AuthSession"("userId", "isValid");

-- CreateIndex
CREATE INDEX "OtpChallenge_phoneNumber_isVerified_expiresAt_idx" ON "OtpChallenge"("phoneNumber", "isVerified", "expiresAt");

-- CreateIndex
CREATE INDEX "UserConsent_userId_purpose_idx" ON "UserConsent"("userId", "purpose");

-- CreateIndex
CREATE UNIQUE INDEX "WorkerProfile_userId_key" ON "WorkerProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "Skill_code_key" ON "Skill"("code");

-- CreateIndex
CREATE UNIQUE INDEX "SkillTranslation_skillId_locale_key" ON "SkillTranslation"("skillId", "locale");

-- CreateIndex
CREATE UNIQUE INDEX "WorkerSkill_workerProfileId_skillId_key" ON "WorkerSkill"("workerProfileId", "skillId");

-- CreateIndex
CREATE UNIQUE INDEX "WorkerAvailabilitySchedule_workerProfileId_dayOfWeek_key" ON "WorkerAvailabilitySchedule"("workerProfileId", "dayOfWeek");

-- CreateIndex
CREATE UNIQUE INDEX "EmployerProfile_userId_key" ON "EmployerProfile"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "OrganizationMember_organizationId_userId_key" ON "OrganizationMember"("organizationId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "JobApplication_jobId_workerId_key" ON "JobApplication"("jobId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "JobInvitation_jobId_workerId_key" ON "JobInvitation"("jobId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "Booking_idempotencyKey_key" ON "Booking"("idempotencyKey");

-- CreateIndex
CREATE UNIQUE INDEX "WorkAgreement_bookingId_key" ON "WorkAgreement"("bookingId");

-- CreateIndex
CREATE UNIQUE INDEX "SavedJob_userId_jobId_key" ON "SavedJob"("userId", "jobId");

-- CreateIndex
CREATE UNIQUE INDEX "SavedWorker_employerId_workerId_key" ON "SavedWorker"("employerId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "WorkerShortlist_employerId_workerId_key" ON "WorkerShortlist"("employerId", "workerId");

-- CreateIndex
CREATE INDEX "Notification_recipientId_isRead_idx" ON "Notification"("recipientId", "isRead");

-- CreateIndex
CREATE INDEX "JobActivityLog_jobId_createdAt_idx" ON "JobActivityLog"("jobId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "EmergencyContact_userId_key" ON "EmergencyContact"("userId");

-- CreateIndex
CREATE UNIQUE INDEX "UserPreference_userId_key" ON "UserPreference"("userId");

-- CreateIndex
CREATE INDEX "AuditLog_userId_action_createdAt_idx" ON "AuditLog"("userId", "action", "createdAt");

-- CreateIndex
CREATE INDEX "TrackingSession_assignmentId_status_idx" ON "TrackingSession"("assignmentId", "status");

-- CreateIndex
CREATE INDEX "TrackingSession_workerId_status_idx" ON "TrackingSession"("workerId", "status");

-- CreateIndex
CREATE INDEX "LocationTelemetry_sessionId_recordedAt_idx" ON "LocationTelemetry"("sessionId", "recordedAt");

-- CreateIndex
CREATE INDEX "LocationTelemetry_sessionId_sequenceNumber_idx" ON "LocationTelemetry"("sessionId", "sequenceNumber");

-- CreateIndex
CREATE UNIQUE INDEX "Journey_assignmentId_key" ON "Journey"("assignmentId");

-- CreateIndex
CREATE INDEX "JourneyEvent_journeyId_timestamp_idx" ON "JourneyEvent"("journeyId", "timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "EmergencySharingSession_token_key" ON "EmergencySharingSession"("token");

-- CreateIndex
CREATE INDEX "EmergencySharingSession_token_isActive_expiresAt_idx" ON "EmergencySharingSession"("token", "isActive", "expiresAt");

-- CreateIndex
CREATE INDEX "OfflineBreadcrumb_sessionId_sequenceNumber_idx" ON "OfflineBreadcrumb"("sessionId", "sequenceNumber");

-- CreateIndex
CREATE INDEX "AiConversation_userId_updatedAt_idx" ON "AiConversation"("userId", "updatedAt");

-- CreateIndex
CREATE INDEX "AiMessage_conversationId_createdAt_idx" ON "AiMessage"("conversationId", "createdAt");

-- CreateIndex
CREATE UNIQUE INDEX "AiActionConfirmation_token_key" ON "AiActionConfirmation"("token");

-- CreateIndex
CREATE INDEX "AiActionConfirmation_token_status_idx" ON "AiActionConfirmation"("token", "status");

-- CreateIndex
CREATE INDEX "AiActionConfirmation_userId_status_idx" ON "AiActionConfirmation"("userId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "SkillPassport_workerId_key" ON "SkillPassport"("workerId");

-- CreateIndex
CREATE UNIQUE INDEX "SkillPassport_shareToken_key" ON "SkillPassport"("shareToken");

-- CreateIndex
CREATE INDEX "SkillPassport_shareToken_idx" ON "SkillPassport"("shareToken");

-- CreateIndex
CREATE INDEX "SkillCredential_passportId_skillCode_idx" ON "SkillCredential"("passportId", "skillCode");

-- CreateIndex
CREATE INDEX "WageIntelligenceRecord_tradeCategory_city_locality_idx" ON "WageIntelligenceRecord"("tradeCategory", "city", "locality");

-- CreateIndex
CREATE INDEX "DemandForecastRecord_tradeCategory_city_locality_idx" ON "DemandForecastRecord"("tradeCategory", "city", "locality");

-- CreateIndex
CREATE INDEX "RiskSignalRecord_targetId_signalType_idx" ON "RiskSignalRecord"("targetId", "signalType");

-- CreateIndex
CREATE INDEX "RiskSignalRecord_severity_createdAt_idx" ON "RiskSignalRecord"("severity", "createdAt");

-- CreateIndex
CREATE INDEX "EnterpriseOrganizationMember_organizationId_userId_idx" ON "EnterpriseOrganizationMember"("organizationId", "userId");

-- CreateIndex
CREATE INDEX "EnterpriseWorksite_organizationId_status_idx" ON "EnterpriseWorksite"("organizationId", "status");

-- CreateIndex
CREATE INDEX "WorkforceRequest_organizationId_status_idx" ON "WorkforceRequest"("organizationId", "status");

-- CreateIndex
CREATE INDEX "WorkforceRequestItem_requestId_trade_idx" ON "WorkforceRequestItem"("requestId", "trade");

-- CreateIndex
CREATE INDEX "ShiftSchedule_organizationId_worksiteId_date_idx" ON "ShiftSchedule"("organizationId", "worksiteId", "date");

-- CreateIndex
CREATE INDEX "DispatchBatch_organizationId_workforceRequestId_idx" ON "DispatchBatch"("organizationId", "workforceRequestId");

-- CreateIndex
CREATE INDEX "DispatchInvitation_batchId_workerId_idx" ON "DispatchInvitation"("batchId", "workerId");

-- CreateIndex
CREATE INDEX "DispatchInvitation_workerId_status_idx" ON "DispatchInvitation"("workerId", "status");

-- CreateIndex
CREATE INDEX "WorkforceWaitlist_workforceRequestId_trade_idx" ON "WorkforceWaitlist"("workforceRequestId", "trade");

-- CreateIndex
CREATE INDEX "WorkforceSimulation_organizationId_createdAt_idx" ON "WorkforceSimulation"("organizationId", "createdAt");

-- CreateIndex
CREATE INDEX "AttendanceSession_workerId_state_idx" ON "AttendanceSession"("workerId", "state");

-- CreateIndex
CREATE INDEX "AttendanceSession_worksiteId_checkInTimestamp_idx" ON "AttendanceSession"("worksiteId", "checkInTimestamp");

-- CreateIndex
CREATE INDEX "AttendanceSession_assignmentId_idx" ON "AttendanceSession"("assignmentId");

-- CreateIndex
CREATE INDEX "BreakSession_attendanceSessionId_workerId_idx" ON "BreakSession"("attendanceSessionId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "QRChallenge_nonce_key" ON "QRChallenge"("nonce");

-- CreateIndex
CREATE INDEX "QRChallenge_worksiteId_expiresAt_idx" ON "QRChallenge"("worksiteId", "expiresAt");

-- CreateIndex
CREATE INDEX "QRRedemption_workerId_idx" ON "QRRedemption"("workerId");

-- CreateIndex
CREATE UNIQUE INDEX "QRRedemption_challengeId_workerId_key" ON "QRRedemption"("challengeId", "workerId");

-- CreateIndex
CREATE INDEX "Timesheet_workerId_shiftDate_idx" ON "Timesheet"("workerId", "shiftDate");

-- CreateIndex
CREATE INDEX "Timesheet_organizationId_status_idx" ON "Timesheet"("organizationId", "status");

-- CreateIndex
CREATE INDEX "AttendanceCorrection_attendanceSessionId_status_idx" ON "AttendanceCorrection"("attendanceSessionId", "status");

-- CreateIndex
CREATE INDEX "AttendanceDispute_workerId_status_idx" ON "AttendanceDispute"("workerId", "status");

-- CreateIndex
CREATE INDEX "AttendanceDispute_employerId_status_idx" ON "AttendanceDispute"("employerId", "status");

-- CreateIndex
CREATE INDEX "WorkCompletionDeclaration_assignmentId_workerId_idx" ON "WorkCompletionDeclaration"("assignmentId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollPreparation_timesheetId_key" ON "PayrollPreparation"("timesheetId");

-- CreateIndex
CREATE UNIQUE INDEX "PayrollPreparation_idempotencyKey_key" ON "PayrollPreparation"("idempotencyKey");

-- CreateIndex
CREATE INDEX "PayrollPreparation_organizationId_workerId_idx" ON "PayrollPreparation"("organizationId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentOrder_orderReference_key" ON "PaymentOrder"("orderReference");

-- CreateIndex
CREATE UNIQUE INDEX "PaymentOrder_idempotencyKey_key" ON "PaymentOrder"("idempotencyKey");

-- CreateIndex
CREATE INDEX "PaymentOrder_employerId_status_idx" ON "PaymentOrder"("employerId", "status");

-- CreateIndex
CREATE INDEX "PaymentOrder_organizationId_status_idx" ON "PaymentOrder"("organizationId", "status");

-- CreateIndex
CREATE INDEX "PayoutBeneficiary_workerId_status_idx" ON "PayoutBeneficiary"("workerId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "WorkerPayoutRequest_idempotencyKey_key" ON "WorkerPayoutRequest"("idempotencyKey");

-- CreateIndex
CREATE INDEX "WorkerPayoutRequest_workerId_status_idx" ON "WorkerPayoutRequest"("workerId", "status");

-- CreateIndex
CREATE INDEX "WorkerPayoutRequest_timesheetId_idx" ON "WorkerPayoutRequest"("timesheetId");

-- CreateIndex
CREATE UNIQUE INDEX "WageObligation_timesheetId_key" ON "WageObligation"("timesheetId");

-- CreateIndex
CREATE INDEX "WageObligation_workerId_isFunded_idx" ON "WageObligation"("workerId", "isFunded");

-- CreateIndex
CREATE INDEX "WageObligation_employerId_idx" ON "WageObligation"("employerId");

-- CreateIndex
CREATE UNIQUE INDEX "LedgerAccount_accountCode_key" ON "LedgerAccount"("accountCode");

-- CreateIndex
CREATE UNIQUE INDEX "LedgerJournal_journalReference_key" ON "LedgerJournal"("journalReference");

-- CreateIndex
CREATE INDEX "LedgerJournal_sourceReferenceId_idx" ON "LedgerJournal"("sourceReferenceId");

-- CreateIndex
CREATE INDEX "LedgerEntry_journalId_idx" ON "LedgerEntry"("journalId");

-- CreateIndex
CREATE INDEX "LedgerEntry_accountCode_idx" ON "LedgerEntry"("accountCode");

-- CreateIndex
CREATE UNIQUE INDEX "DigitalWageReceipt_receiptNumber_key" ON "DigitalWageReceipt"("receiptNumber");

-- CreateIndex
CREATE INDEX "DigitalWageReceipt_workerId_idx" ON "DigitalWageReceipt"("workerId");

-- CreateIndex
CREATE INDEX "DigitalWageReceipt_payoutId_idx" ON "DigitalWageReceipt"("payoutId");

-- CreateIndex
CREATE INDEX "FinancialReconciliationCase_status_idx" ON "FinancialReconciliationCase"("status");

-- CreateIndex
CREATE INDEX "Conversation_assignmentId_idx" ON "Conversation"("assignmentId");

-- CreateIndex
CREATE INDEX "Conversation_organizationId_idx" ON "Conversation"("organizationId");

-- CreateIndex
CREATE UNIQUE INDEX "ChatMessage_idempotencyKey_key" ON "ChatMessage"("idempotencyKey");

-- CreateIndex
CREATE INDEX "ChatMessage_conversationId_createdAt_idx" ON "ChatMessage"("conversationId", "createdAt");

-- CreateIndex
CREATE INDEX "ChatMessage_senderUserId_idx" ON "ChatMessage"("senderUserId");

-- CreateIndex
CREATE INDEX "WorkflowDefinition_organizationId_isActive_idx" ON "WorkflowDefinition"("organizationId", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "WorkflowExecution_idempotencyKey_key" ON "WorkflowExecution"("idempotencyKey");

-- CreateIndex
CREATE INDEX "WorkflowExecution_workflowId_status_idx" ON "WorkflowExecution"("workflowId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "SupportTicket_ticketNumber_key" ON "SupportTicket"("ticketNumber");

-- CreateIndex
CREATE INDEX "SupportTicket_raisedByUserId_status_idx" ON "SupportTicket"("raisedByUserId", "status");

-- CreateIndex
CREATE INDEX "SupportTicket_priority_status_idx" ON "SupportTicket"("priority", "status");

-- CreateIndex
CREATE UNIQUE INDEX "CommunicationConsent_userId_key" ON "CommunicationConsent"("userId");

-- CreateIndex
CREATE INDEX "SafetyEmergencyContact_workerId_idx" ON "SafetyEmergencyContact"("workerId");

-- CreateIndex
CREATE UNIQUE INDEX "EmergencyIncident_sharingToken_key" ON "EmergencyIncident"("sharingToken");

-- CreateIndex
CREATE INDEX "EmergencyIncident_workerId_status_idx" ON "EmergencyIncident"("workerId", "status");

-- CreateIndex
CREATE INDEX "WorksiteHazardReport_worksiteId_isResolved_idx" ON "WorksiteHazardReport"("worksiteId", "isResolved");

-- CreateIndex
CREATE INDEX "SafetyChecklistResponse_assignmentId_workerId_idx" ON "SafetyChecklistResponse"("assignmentId", "workerId");

-- CreateIndex
CREATE UNIQUE INDEX "SafetyIncidentReport_caseNumber_key" ON "SafetyIncidentReport"("caseNumber");

-- CreateIndex
CREATE INDEX "SafetyIncidentReport_reporterUserId_status_idx" ON "SafetyIncidentReport"("reporterUserId", "status");

-- CreateIndex
CREATE INDEX "SafetyIncidentReport_category_status_idx" ON "SafetyIncidentReport"("category", "status");

-- CreateIndex
CREATE UNIQUE INDEX "EmployerTrustRecord_employerId_key" ON "EmployerTrustRecord"("employerId");

-- CreateIndex
CREATE INDEX "EmployerTrustRecord_verificationStatus_idx" ON "EmployerTrustRecord"("verificationStatus");

-- CreateIndex
CREATE INDEX "SkillTaxonomyItem_trade_version_idx" ON "SkillTaxonomyItem"("trade", "version");

-- CreateIndex
CREATE INDEX "WorkerSkillRecord_workerId_skillId_idx" ON "WorkerSkillRecord"("workerId", "skillId");

-- CreateIndex
CREATE UNIQUE INDEX "DigitalSkillPassport_workerId_key" ON "DigitalSkillPassport"("workerId");

-- CreateIndex
CREATE UNIQUE INDEX "DigitalSkillPassport_shareToken_key" ON "DigitalSkillPassport"("shareToken");

-- CreateIndex
CREATE INDEX "DigitalSkillPassport_workerId_shareToken_idx" ON "DigitalSkillPassport"("workerId", "shareToken");

-- CreateIndex
CREATE INDEX "LearningCourse_tradeCategory_level_idx" ON "LearningCourse"("tradeCategory", "level");

-- CreateIndex
CREATE INDEX "LessonEnrollmentProgress_workerId_courseId_idx" ON "LessonEnrollmentProgress"("workerId", "courseId");

-- CreateIndex
CREATE INDEX "VocationalTrainingCenter_city_locality_idx" ON "VocationalTrainingCenter"("city", "locality");

-- CreateIndex
CREATE INDEX "ApprenticeshipListing_trade_employerId_idx" ON "ApprenticeshipListing"("trade", "employerId");

-- CreateIndex
CREATE UNIQUE INDEX "WelfareSchemeCatalog_schemeCode_key" ON "WelfareSchemeCatalog"("schemeCode");

-- CreateIndex
CREATE INDEX "WelfareSchemeCatalog_schemeCode_category_idx" ON "WelfareSchemeCatalog"("schemeCode", "category");

-- CreateIndex
CREATE INDEX "AnalyticsMetricObservation_metricKey_timestamp_idx" ON "AnalyticsMetricObservation"("metricKey", "timestamp");

-- CreateIndex
CREATE INDEX "AnalyticsMetricObservation_city_trade_idx" ON "AnalyticsMetricObservation"("city", "trade");

-- CreateIndex
CREATE INDEX "OperationalAlert_category_isAcknowledged_idx" ON "OperationalAlert"("category", "isAcknowledged");

-- CreateIndex
CREATE UNIQUE INDEX "FeatureFlagRecord_key_key" ON "FeatureFlagRecord"("key");

-- CreateIndex
CREATE INDEX "FeatureFlagRecord_key_isEnabled_idx" ON "FeatureFlagRecord"("key", "isEnabled");

-- CreateIndex
CREATE INDEX "SuperadminApprovalRequest_status_requestType_idx" ON "SuperadminApprovalRequest"("status", "requestType");

-- CreateIndex
CREATE INDEX "EnterpriseWorkforcePlan_organizationId_status_idx" ON "EnterpriseWorkforcePlan"("organizationId", "status");

-- CreateIndex
CREATE UNIQUE INDEX "AdministratorAccount_email_key" ON "AdministratorAccount"("email");

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RolePermission" ADD CONSTRAINT "RolePermission_permissionId_fkey" FOREIGN KEY ("permissionId") REFERENCES "Permission"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRoleMapping" ADD CONSTRAINT "UserRoleMapping_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserRoleMapping" ADD CONSTRAINT "UserRoleMapping_roleId_fkey" FOREIGN KEY ("roleId") REFERENCES "Role"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuthSession" ADD CONSTRAINT "AuthSession_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserConsent" ADD CONSTRAINT "UserConsent_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerProfile" ADD CONSTRAINT "WorkerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillTranslation" ADD CONSTRAINT "SkillTranslation_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerSkill" ADD CONSTRAINT "WorkerSkill_workerProfileId_fkey" FOREIGN KEY ("workerProfileId") REFERENCES "WorkerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerSkill" ADD CONSTRAINT "WorkerSkill_skillId_fkey" FOREIGN KEY ("skillId") REFERENCES "Skill"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerExperience" ADD CONSTRAINT "WorkerExperience_workerProfileId_fkey" FOREIGN KEY ("workerProfileId") REFERENCES "WorkerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerCertificate" ADD CONSTRAINT "WorkerCertificate_workerProfileId_fkey" FOREIGN KEY ("workerProfileId") REFERENCES "WorkerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerAvailabilitySchedule" ADD CONSTRAINT "WorkerAvailabilitySchedule_workerProfileId_fkey" FOREIGN KEY ("workerProfileId") REFERENCES "WorkerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerServiceArea" ADD CONSTRAINT "WorkerServiceArea_workerProfileId_fkey" FOREIGN KEY ("workerProfileId") REFERENCES "WorkerProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmployerProfile" ADD CONSTRAINT "EmployerProfile_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Organization" ADD CONSTRAINT "Organization_ownerId_fkey" FOREIGN KEY ("ownerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrganizationMember" ADD CONSTRAINT "OrganizationMember_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OrganizationMember" ADD CONSTRAINT "OrganizationMember_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Worksite" ADD CONSTRAINT "Worksite_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Worksite" ADD CONSTRAINT "Worksite_organizationId_fkey" FOREIGN KEY ("organizationId") REFERENCES "Organization"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Job" ADD CONSTRAINT "Job_worksiteId_fkey" FOREIGN KEY ("worksiteId") REFERENCES "Worksite"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobApplication" ADD CONSTRAINT "JobApplication_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobApplication" ADD CONSTRAINT "JobApplication_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobInvitation" ADD CONSTRAINT "JobInvitation_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobInvitation" ADD CONSTRAINT "JobInvitation_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobOffer" ADD CONSTRAINT "JobOffer_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobOffer" ADD CONSTRAINT "JobOffer_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobOffer" ADD CONSTRAINT "JobOffer_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "OfferNegotiation" ADD CONSTRAINT "OfferNegotiation_offerId_fkey" FOREIGN KEY ("offerId") REFERENCES "JobOffer"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Booking" ADD CONSTRAINT "Booking_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkAgreement" ADD CONSTRAINT "WorkAgreement_bookingId_fkey" FOREIGN KEY ("bookingId") REFERENCES "Booking"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkAgreement" ADD CONSTRAINT "WorkAgreement_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkAgreement" ADD CONSTRAINT "WorkAgreement_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkAgreement" ADD CONSTRAINT "WorkAgreement_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CrewRequirement" ADD CONSTRAINT "CrewRequirement_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CrewMember" ADD CONSTRAINT "CrewMember_crewRequirementId_fkey" FOREIGN KEY ("crewRequirementId") REFERENCES "CrewRequirement"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedJob" ADD CONSTRAINT "SavedJob_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedJob" ADD CONSTRAINT "SavedJob_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedWorker" ADD CONSTRAINT "SavedWorker_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedWorker" ADD CONSTRAINT "SavedWorker_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerShortlist" ADD CONSTRAINT "WorkerShortlist_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkerShortlist" ADD CONSTRAINT "WorkerShortlist_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Notification" ADD CONSTRAINT "Notification_recipientId_fkey" FOREIGN KEY ("recipientId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JobActivityLog" ADD CONSTRAINT "JobActivityLog_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_jobId_fkey" FOREIGN KEY ("jobId") REFERENCES "Job"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Assignment" ADD CONSTRAINT "Assignment_employerId_fkey" FOREIGN KEY ("employerId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationRequest" ADD CONSTRAINT "VerificationRequest_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VerificationDocument" ADD CONSTRAINT "VerificationDocument_verificationRequestId_fkey" FOREIGN KEY ("verificationRequestId") REFERENCES "VerificationRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ProfileMedia" ADD CONSTRAINT "ProfileMedia_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "EmergencyContact" ADD CONSTRAINT "EmergencyContact_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserPreference" ADD CONSTRAINT "UserPreference_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AuditLog" ADD CONSTRAINT "AuditLog_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "LocationTelemetry" ADD CONSTRAINT "LocationTelemetry_sessionId_fkey" FOREIGN KEY ("sessionId") REFERENCES "TrackingSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "JourneyEvent" ADD CONSTRAINT "JourneyEvent_journeyId_fkey" FOREIGN KEY ("journeyId") REFERENCES "Journey"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiConversation" ADD CONSTRAINT "AiConversation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiMessage" ADD CONSTRAINT "AiMessage_conversationId_fkey" FOREIGN KEY ("conversationId") REFERENCES "AiConversation"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiActionConfirmation" ADD CONSTRAINT "AiActionConfirmation_messageId_fkey" FOREIGN KEY ("messageId") REFERENCES "AiMessage"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiActionConfirmation" ADD CONSTRAINT "AiActionConfirmation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillPassport" ADD CONSTRAINT "SkillPassport_workerId_fkey" FOREIGN KEY ("workerId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SkillCredential" ADD CONSTRAINT "SkillCredential_passportId_fkey" FOREIGN KEY ("passportId") REFERENCES "SkillPassport"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "WorkforceRequestItem" ADD CONSTRAINT "WorkforceRequestItem_requestId_fkey" FOREIGN KEY ("requestId") REFERENCES "WorkforceRequest"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "DispatchInvitation" ADD CONSTRAINT "DispatchInvitation_batchId_fkey" FOREIGN KEY ("batchId") REFERENCES "DispatchBatch"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BreakSession" ADD CONSTRAINT "BreakSession_attendanceSessionId_fkey" FOREIGN KEY ("attendanceSessionId") REFERENCES "AttendanceSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "QRRedemption" ADD CONSTRAINT "QRRedemption_challengeId_fkey" FOREIGN KEY ("challengeId") REFERENCES "QRChallenge"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Timesheet" ADD CONSTRAINT "Timesheet_attendanceSessionId_fkey" FOREIGN KEY ("attendanceSessionId") REFERENCES "AttendanceSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttendanceCorrection" ADD CONSTRAINT "AttendanceCorrection_attendanceSessionId_fkey" FOREIGN KEY ("attendanceSessionId") REFERENCES "AttendanceSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AttendanceDispute" ADD CONSTRAINT "AttendanceDispute_attendanceSessionId_fkey" FOREIGN KEY ("attendanceSessionId") REFERENCES "AttendanceSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- ============================================================
-- Stage 11 PostGIS GIST Spatial Indexes & Geography Sync
-- ============================================================
CREATE INDEX IF NOT EXISTS "WorkerProfile_serviceGeography_gix" ON "WorkerProfile" USING GIST ("serviceGeography");
CREATE INDEX IF NOT EXISTS "Worksite_locationGeography_gix" ON "Worksite" USING GIST ("locationGeography");
CREATE INDEX IF NOT EXISTS "Job_locationGeography_gix" ON "Job" USING GIST ("locationGeography");

CREATE OR REPLACE FUNCTION kaamsetu_sync_worker_geog() RETURNS TRIGGER AS $$
BEGIN
  IF NEW."latitude" IS NOT NULL AND NEW."longitude" IS NOT NULL THEN
    NEW."serviceGeography" := ST_SetSRID(ST_MakePoint(NEW."longitude", NEW."latitude"), 4326)::geography;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_worker_profile_geog ON "WorkerProfile";
CREATE TRIGGER trg_worker_profile_geog
  BEFORE INSERT OR UPDATE OF "latitude", "longitude" ON "WorkerProfile"
  FOR EACH ROW EXECUTE FUNCTION kaamsetu_sync_worker_geog();

CREATE OR REPLACE FUNCTION kaamsetu_sync_location_geog() RETURNS TRIGGER AS $$
BEGIN
  IF NEW."latitude" IS NOT NULL AND NEW."longitude" IS NOT NULL THEN
    NEW."locationGeography" := ST_SetSRID(ST_MakePoint(NEW."longitude", NEW."latitude"), 4326)::geography;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_worksite_geog ON "Worksite";
CREATE TRIGGER trg_worksite_geog
  BEFORE INSERT OR UPDATE OF "latitude", "longitude" ON "Worksite"
  FOR EACH ROW EXECUTE FUNCTION kaamsetu_sync_location_geog();

DROP TRIGGER IF EXISTS trg_job_geog ON "Job";
CREATE TRIGGER trg_job_geog
  BEFORE INSERT OR UPDATE OF "latitude", "longitude" ON "Job"
  FOR EACH ROW EXECUTE FUNCTION kaamsetu_sync_location_geog();


