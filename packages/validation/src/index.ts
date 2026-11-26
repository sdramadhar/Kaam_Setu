import { z } from 'zod';
import {
  UserRole,
  TradeCategory,
  WageType,
  AssignmentStatus,
  SupportedLanguage,
} from '@shramsetu/shared-types';

export const RequestOtpSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Must be a valid 10-digit Indian mobile number'),
});

export const VerifyOtpSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^[6-9]\d{9}$/, 'Must be a valid 10-digit Indian mobile number'),
  otpCode: z.string().length(6, 'OTP must be exactly 6 digits'),
});

export const GeoPointSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const CreateJobSchema = z.object({
  title: z.string().min(5).max(160),
  description: z.string().min(10).max(2000),
  trade: z.nativeEnum(TradeCategory),
  wageType: z.nativeEnum(WageType).default(WageType.DAILY),
  wageOfferedPaise: z.number().int().min(50000).max(1000000), // ₹500 to ₹10,000
  headcountRequired: z.number().int().min(1).max(50).default(1),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  startTime: z.string().regex(/^\d{2}:\d{2}$/),
  estimatedDurationHours: z.number().min(1).max(24).default(8),
  worksiteAddress: z.string().min(5).max(255),
  worksiteLocation: GeoPointSchema,
  safetyGearRequired: z.array(z.string()).default([]),
  toolsProvided: z.boolean().default(false),
});

export const DispatchOfferAcceptanceSchema = z.object({
  offerId: z.string().uuid(),
  trackingConsent: z.boolean(),
});

export const LocationUpdateSchema = z.object({
  assignmentId: z.string().uuid(),
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
  accuracyMeters: z.number().min(0).max(500).optional(),
  speedMps: z.number().min(0).max(100).optional(),
  headingDegrees: z.number().min(0).max(360).optional(),
  recordedAt: z.string().datetime(),
});

export const WorksiteAttendanceCheckInSchema = z.object({
  assignmentId: z.string().uuid(),
  location: GeoPointSchema,
  qrCodeToken: z.string().optional(),
});

export const CreatePaymentOrderSchema = z.object({
  assignmentId: z.string().uuid(),
  amountPaise: z.number().int().positive(),
  idempotencyKey: z.string().min(8).max(128),
});
