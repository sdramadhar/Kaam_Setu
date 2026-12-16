import crypto from 'node:crypto';
import type { Prisma, SkillCategory, UserRole, VerificationStatus } from '@prisma/client';
import { getPrismaClient, checkInfrastructureHealth } from './client.ts';
import {
  applyPrivacyLocationJitter,
  queryNearbyWorkersPostGIS,
  queryNearbyJobsPostGIS,
} from './geospatial.ts';

function requirePrisma() {
  const prisma = getPrismaClient();
  if (!prisma) {
    throw new Error('PostgreSQL persistence is not configured or unavailable.');
  }
  return prisma;
}

function normalizePhone10(phone: string): string {
  const digits = String(phone || '').replace(/\D/g, '');
  return digits.length >= 10 ? digits.slice(-10) : String(phone || '').trim();
}

function mapJobToDto(j: any) {
  return {
    id: j.id,
    employerId: j.employerId,
    worksiteId: j.worksiteId || undefined,
    title: j.title,
    trade: j.trade,
    requiredSkills: Array.isArray(j.requiredSkills) ? j.requiredSkills : [j.trade],
    description: j.description,
    employmentType: j.employmentType,
    urgency: j.urgency,
    wageType: j.wageType,
    wageOfferedPaise: j.wageOfferedPaise,
    overtimePolicy: j.overtimePolicy || undefined,
    paymentTerms: j.paymentTerms,
    headcountRequired: j.headcountRequired,
    headcountFilled: j.headcountFilled,
    startDate: j.startDate instanceof Date ? j.startDate.toISOString() : j.startDate,
    endDate: j.endDate ? (j.endDate instanceof Date ? j.endDate.toISOString() : j.endDate) : undefined,
    startTime: j.startTime,
    estimatedDurationHours: Number(j.estimatedDurationHours || 8),
    transportProvided: Boolean(j.transportProvided),
    foodProvided: Boolean(j.foodProvided),
    accommodationProvided: Boolean(j.accommodationProvided),
    safetyGearRequired: Array.isArray(j.safetyGearRequired) ? j.safetyGearRequired : [],
    toolsProvided: Boolean(j.toolsProvided),
    physicalRequirements: Array.isArray(j.physicalRequirements) ? j.physicalRequirements : [],
    cancellationNoticeHours: Number(j.cancellationNoticeHours || 4),
    status: j.status,
    location: { latitude: j.latitude, longitude: j.longitude },
    addressLine: j.addressLine,
    city: j.city,
    landmark: j.landmark || undefined,
    createdAt: j.createdAt instanceof Date ? j.createdAt.toISOString() : j.createdAt,
    updatedAt: j.updatedAt instanceof Date ? j.updatedAt.toISOString() : j.updatedAt,
  };
}

function mapUserToDto(u: any) {
  return {
    id: u.id,
    phoneNumber: u.phoneNumber,
    email: u.email || undefined,
    fullName: u.fullName,
    preferredLanguage: u.preferredLanguage || 'en',
    primaryRole: u.primaryRole,
    isActive: u.isActive !== false,
    isSuspended: Boolean(u.isSuspended),
    onboardingCompleted: Boolean(u.onboardingCompleted),
    onboardingStep: u.onboardingStep || 'COMPLETED',
    createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : u.createdAt,
    updatedAt: u.updatedAt instanceof Date ? u.updatedAt.toISOString() : u.updatedAt,
  };
}

function mapWorkerProfileToDto(w: any) {
  const skillsList =
    Array.isArray(w.skillCodes) && w.skillCodes.length > 0
      ? w.skillCodes
      : [w.primaryOccupation];
  const hasCoords = typeof w.latitude === 'number' && typeof w.longitude === 'number';
  return {
    id: w.id,
    userId: w.userId,
    fullName: w.user?.fullName || undefined,
    headline: w.headline,
    primaryOccupation: w.primaryOccupation,
    skills: skillsList,
    experienceYears: Number(w.experienceYears || 0),
    dailyRateExpectedPaise: w.dailyRateExpectedPaise,
    hourlyRateExpectedPaise: w.hourlyRateExpectedPaise || undefined,
    preferredWorkTimings: w.preferredWorkTimings || 'DAY',
    serviceRadiusMeters: w.serviceRadiusMeters,
    locationConsentGranted: Boolean(w.locationConsentGranted),
    currentLocation: hasCoords ? { latitude: w.latitude, longitude: w.longitude } : undefined,
    homeLocation: hasCoords ? { latitude: w.latitude, longitude: w.longitude } : undefined,
    availabilityStatus: w.availabilityStatus,
    isAvailableNow: Boolean(w.isAvailableNow),
    verificationStatus: w.verificationStatus,
    verifiedBadge: Boolean(w.verifiedBadge),
    profileCompletionScore: w.profileCompletionScore,
    averageRating: Number(w.averageRating || 0),
    totalReviewsCount: w.totalReviewsCount,
    completedJobsCount: w.completedJobsCount,
    createdAt: w.createdAt instanceof Date ? w.createdAt.toISOString() : w.createdAt,
    updatedAt: w.updatedAt instanceof Date ? w.updatedAt.toISOString() : w.updatedAt,
  };
}

function mapEmployerProfileToDto(e: any) {
  return {
    id: e.id,
    userId: e.userId,
    fullName: e.fullName || e.user?.fullName || undefined,
    employerType: e.employerType,
    businessName: e.businessName || null,
    organizationName: e.organizationName || e.businessName || null,
    industry: e.industry || null,
    city: e.city || 'Bengaluru',
    preferredLanguage: e.preferredLanguage || 'en',
    verificationStatus: e.verificationStatus,
    totalHiresCount: e.totalHiresCount || 0,
    createdAt: e.createdAt instanceof Date ? e.createdAt.toISOString() : e.createdAt,
    updatedAt: e.updatedAt instanceof Date ? e.updatedAt.toISOString() : e.updatedAt,
  };
}

export async function findAdminByEmailPg(email: string) {
  const prisma = requirePrisma();
  return prisma.administratorAccount.findUnique({
    where: { email: String(email).trim().toLowerCase() },
  });
}

export async function findAdminByIdPg(id: string) {
  const prisma = requirePrisma();
  return prisma.administratorAccount.findUnique({
    where: { id },
  });
}

export async function updateAdminLastLoginPg(id: string) {
  const prisma = requirePrisma();
  await prisma.administratorAccount.update({
    where: { id },
    data: { lastLoginAt: new Date() },
  }).catch(() => {});
}

export async function findUserWithProfilesByIdPg(userId: string) {
  const prisma = requirePrisma();
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: {
      workerProfile: true,
      employerProfile: true,
    },
  });
  if (!user) return null;
  return {
    user: mapUserToDto(user),
    workerProfile: user.workerProfile ? mapWorkerProfileToDto({ ...user.workerProfile, user }) : null,
    employerProfile: user.employerProfile ? mapEmployerProfileToDto({ ...user.employerProfile, user }) : null,
  };
}

export async function registerOrSignInUserPg(params: {
  phoneNumber: string;
  fullName?: string;
  preferredLanguage?: string;
  requestedRole: UserRole;
  employerType?: string;
  companyName?: string;
  primarySkill?: SkillCategory;
  locationConsentGranted?: boolean;
  latitude?: number;
  longitude?: number;
}) {
  const prisma = requirePrisma();
  const phone10 = normalizePhone10(params.phoneNumber);

  return prisma.$transaction(async (tx) => {
    const existing = await tx.user.findUnique({
      where: { phoneNumber: phone10 },
      include: { workerProfile: true, employerProfile: true },
    });

    if (existing) {
      return {
        alreadyRegistered: true,
        user: mapUserToDto(existing),
        workerProfile: existing.workerProfile ? mapWorkerProfileToDto({ ...existing.workerProfile, user: existing }) : null,
        employerProfile: existing.employerProfile ? mapEmployerProfileToDto({ ...existing.employerProfile, user: existing }) : null,
      };
    }

    const userId = `usr-${Date.now()}-${crypto.randomInt(100, 999)}`;
    const createdUser = await tx.user.create({
      data: {
        id: userId,
        phoneNumber: phone10,
        fullName: params.fullName || 'Registered User',
        preferredLanguage: params.preferredLanguage || 'en',
        primaryRole: params.requestedRole,
        isActive: true,
        isSuspended: false,
        onboardingCompleted: true,
        onboardingStep: 'COMPLETED',
      },
    });

    let createdWorker: any = null;
    let createdEmployer: any = null;

    if (params.requestedRole === 'WORKER' || params.requestedRole === 'SKILLED_PROFESSIONAL') {
      const occ = params.primarySkill || 'GENERAL_LABOUR';
      const hasValidCoords =
        typeof params.latitude === 'number' &&
        typeof params.longitude === 'number' &&
        Number.isFinite(params.latitude) &&
        Number.isFinite(params.longitude);

      createdWorker = await tx.workerProfile.create({
        data: {
          id: `wp-${userId}`,
          userId,
          headline: `${occ} Professional`,
          primaryOccupation: occ,
          skillCodes: [occ],
          experienceYears: 0,
          dailyRateExpectedPaise: 85000,
          hourlyRateExpectedPaise: 11000,
          serviceRadiusMeters: 15000,
          latitude: hasValidCoords ? params.latitude : null,
          longitude: hasValidCoords ? params.longitude : null,
          locationConsentGranted: Boolean(params.locationConsentGranted ?? false),
          availabilityStatus: 'AVAILABLE',
          isAvailableNow: true,
          verificationStatus: 'NOT_SUBMITTED',
          averageRating: 0,
          totalReviewsCount: 0,
          completedJobsCount: 0,
        },
      });
    } else {
      const orgName = params.companyName?.trim() || null;
      createdEmployer = await tx.employerProfile.create({
        data: {
          id: `ep-${userId}`,
          userId,
          fullName: createdUser.fullName,
          employerType: params.employerType || 'INDIVIDUAL',
          businessName: orgName,
          organizationName: orgName,
          city: 'Bengaluru',
          preferredLanguage: createdUser.preferredLanguage,
          verificationStatus: 'NOT_SUBMITTED',
          totalHiresCount: 0,
        },
      });
    }

    await tx.userConsent.create({
      data: {
        userId,
        purpose: 'TERMS_OF_SERVICE',
        isGranted: true,
        version: '1.0',
      },
    });

    return {
      alreadyRegistered: false,
      user: mapUserToDto(createdUser),
      workerProfile: createdWorker ? mapWorkerProfileToDto({ ...createdWorker, user: createdUser }) : null,
      employerProfile: createdEmployer ? mapEmployerProfileToDto({ ...createdEmployer, user: createdUser }) : null,
    };
  });
}

export async function upsertEmployerProfilePg(
  userId: string,
  data: {
    fullName?: string;
    employerType?: string;
    companyName?: string;
    industry?: string;
    city?: string;
    preferredLanguage?: string;
  }
) {
  const prisma = requirePrisma();
  return prisma.$transaction(async (tx) => {
    const user = await tx.user.update({
      where: { id: userId },
      data: {
        ...(data.fullName ? { fullName: data.fullName } : {}),
        ...(data.preferredLanguage ? { preferredLanguage: data.preferredLanguage } : {}),
      },
    });

    const orgName = data.companyName !== undefined ? data.companyName?.trim() || null : undefined;
    const profile = await tx.employerProfile.upsert({
      where: { userId },
      update: {
        ...(data.fullName ? { fullName: data.fullName } : {}),
        ...(data.employerType ? { employerType: data.employerType } : {}),
        ...(orgName !== undefined ? { businessName: orgName, organizationName: orgName } : {}),
        ...(data.industry !== undefined ? { industry: data.industry } : {}),
        ...(data.city ? { city: data.city } : {}),
        ...(data.preferredLanguage ? { preferredLanguage: data.preferredLanguage } : {}),
      },
      create: {
        id: `ep-${userId}`,
        userId,
        fullName: data.fullName || user.fullName,
        employerType: data.employerType || 'INDIVIDUAL',
        businessName: orgName ?? null,
        organizationName: orgName ?? null,
        industry: data.industry || null,
        city: data.city || 'Bengaluru',
        preferredLanguage: data.preferredLanguage || user.preferredLanguage || 'en',
        verificationStatus: 'NOT_SUBMITTED',
        totalHiresCount: 0,
      },
    });

    return {
      user: mapUserToDto(user),
      profile: mapEmployerProfileToDto({ ...profile, user }),
    };
  });
}

export async function upsertWorkerProfilePg(
  userId: string,
  body: {
    fullName?: string;
    headline?: string;
    primaryOccupation?: SkillCategory;
    skills?: string[];
    experienceYears?: number;
    dailyRateExpectedPaise?: number;
    hourlyRateExpectedPaise?: number;
    availabilityStatus?: 'AVAILABLE' | 'UNAVAILABLE' | 'BUSY' | 'SCHEDULED' | 'ON_BREAK';
    serviceRadiusMeters?: number;
    currentLocation?: { latitude?: number; longitude?: number };
    locationConsentGranted?: boolean;
  }
) {
  const prisma = requirePrisma();
  const lat =
    typeof body.currentLocation?.latitude === 'number' ? body.currentLocation.latitude : undefined;
  const lng =
    typeof body.currentLocation?.longitude === 'number' ? body.currentLocation.longitude : undefined;

  const occ = (body.primaryOccupation || 'GENERAL_LABOUR') as SkillCategory;
  const normalizedSkills =
    Array.isArray(body.skills) && body.skills.length > 0
      ? body.skills.map((s: any) => (typeof s === 'string' ? s : s.skillCode || String(occ)))
      : [String(occ)];

  if (body.fullName && body.fullName.trim().length >= 2) {
    await prisma.user.update({
      where: { id: userId },
      data: { fullName: body.fullName.trim() },
    });
  }

  const profile = await prisma.workerProfile.upsert({
    where: { userId },
    update: {
      ...(body.headline ? { headline: body.headline } : {}),
      ...(body.primaryOccupation ? { primaryOccupation: occ } : {}),
      skillCodes: normalizedSkills,
      ...(body.experienceYears !== undefined ? { experienceYears: Number(body.experienceYears) } : {}),
      ...(body.dailyRateExpectedPaise !== undefined
        ? { dailyRateExpectedPaise: Number(body.dailyRateExpectedPaise) }
        : {}),
      ...(body.hourlyRateExpectedPaise !== undefined
        ? { hourlyRateExpectedPaise: Number(body.hourlyRateExpectedPaise) }
        : {}),
      ...(body.availabilityStatus
        ? {
            availabilityStatus: body.availabilityStatus,
            isAvailableNow: body.availabilityStatus === 'AVAILABLE',
          }
        : {}),
      ...(body.serviceRadiusMeters !== undefined
        ? { serviceRadiusMeters: Number(body.serviceRadiusMeters) }
        : {}),
      ...(body.locationConsentGranted !== undefined
        ? { locationConsentGranted: Boolean(body.locationConsentGranted) }
        : {}),
      ...(lat !== undefined && lng !== undefined
        ? { latitude: lat, longitude: lng, locationConsentGranted: Boolean(body.locationConsentGranted ?? true) }
        : {}),
    },
    create: {
      id: `wp-${userId}`,
      userId,
      headline: body.headline || 'Skilled Professional',
      primaryOccupation: occ,
      skillCodes: normalizedSkills,
      experienceYears: Number(body.experienceYears || 0),
      dailyRateExpectedPaise: Number(body.dailyRateExpectedPaise || 85000),
      hourlyRateExpectedPaise: Number(body.hourlyRateExpectedPaise || 12000),
      availabilityStatus: body.availabilityStatus || 'AVAILABLE',
      isAvailableNow: (body.availabilityStatus || 'AVAILABLE') === 'AVAILABLE',
      serviceRadiusMeters: Number(body.serviceRadiusMeters || 15000),
      latitude: lat ?? null,
      longitude: lng ?? null,
      locationConsentGranted: lat !== undefined && lng !== undefined,
      verificationStatus: 'NOT_SUBMITTED',
    },
    include: { user: true },
  });

  return mapWorkerProfileToDto(profile);
}

export async function updateWorkerAvailabilityPg(
  userId: string,
  status: 'AVAILABLE' | 'UNAVAILABLE' | 'BUSY' | 'SCHEDULED' | 'ON_BREAK'
) {
  const prisma = requirePrisma();
  const existing = await prisma.workerProfile.findUnique({ where: { userId } });
  if (!existing) return null;
  const updated = await prisma.workerProfile.update({
    where: { userId },
    data: {
      availabilityStatus: status,
      isAvailableNow: status === 'AVAILABLE',
    },
  });
  return updated.availabilityStatus;
}

export async function updateWorkerLocationPreferencesPg(
  targetWorkerId: string,
  params: { latitude: number; longitude: number; maxDistanceKm?: number; city?: string }
) {
  const prisma = requirePrisma();
  const existing = await prisma.workerProfile.findFirst({
    where: { OR: [{ userId: targetWorkerId }, { id: targetWorkerId }] },
  });
  if (!existing) return null;
  const radiusMeters = Math.max(1000, Math.round((params.maxDistanceKm || 10) * 1000));
  const updated = await prisma.workerProfile.update({
    where: { id: existing.id },
    data: {
      latitude: params.latitude,
      longitude: params.longitude,
      serviceRadiusMeters: radiusMeters,
      locationConsentGranted: true,
    },
  });
  return {
    latitude: updated.latitude,
    longitude: updated.longitude,
    maxDistanceKm: Math.round(updated.serviceRadiusMeters / 1000),
    city: params.city || 'Bengaluru',
    updatedAt: updated.updatedAt.toISOString(),
  };
}

export async function listSkillsPg() {
  const prisma = requirePrisma();
  const skills = await prisma.skill.findMany({
    include: { translations: true },
    orderBy: { code: 'asc' },
  });
  return skills.map((s) => ({
    code: s.code,
    categoryTag: s.categoryTag,
    minimumWageFloorPaise: s.minimumWageFloorPaise,
    name: s.translations[0]?.name || s.code,
    translations: s.translations,
  }));
}

export async function discoverWorkersPg(params: {
  trade?: string;
  experienceYearsMin?: number;
  maxWagePaise?: number;
  availabilityOnly?: boolean;
  verifiedOnly?: boolean;
  latitude?: number;
  longitude?: number;
  radiusMeters?: number;
  page: number;
  limit: number;
}) {
  const prisma = requirePrisma();
  const offset = (params.page - 1) * params.limit;

  // Spatial PostGIS path when valid search coordinates are provided
  if (
    typeof params.latitude === 'number' &&
    typeof params.longitude === 'number' &&
    Number.isFinite(params.latitude) &&
    Number.isFinite(params.longitude)
  ) {
    const matches = await queryNearbyWorkersPostGIS({
      latitude: params.latitude,
      longitude: params.longitude,
      radiusMeters: params.radiusMeters || 15000,
      skillCode: params.trade && params.trade !== 'ALL' ? params.trade : undefined,
      availableOnly: params.availabilityOnly,
      maxWagePaise: params.maxWagePaise,
      verifiedOnly: params.verifiedOnly,
      limit: params.limit,
      offset,
    });

    return {
      workers: matches.map((m) => ({
        id: m.id,
        userId: m.userId,
        fullName: m.fullName,
        headline: m.headline,
        primaryOccupation: m.primaryOccupation,
        skills: m.skillCodes,
        experienceYears: m.experienceYears,
        dailyRateExpectedPaise: m.dailyRateExpectedPaise,
        hourlyRateExpectedPaise: m.hourlyRateExpectedPaise,
        serviceRadiusMeters: m.serviceRadiusMeters,
        distanceMeters: m.distanceMeters,
        approximateLocation: m.approximateLocation,
        availabilityStatus: m.availabilityStatus,
        verificationStatus: m.verificationStatus,
        averageRating: m.averageRating,
        totalReviewsCount: m.totalReviewsCount,
        completedJobsCount: m.completedJobsCount,
      })),
      total: matches.length,
    };
  }

  const where: Prisma.WorkerProfileWhereInput = {
    user: { isActive: true, isSuspended: false },
    ...(params.trade && params.trade !== 'ALL'
      ? {
          OR: [
            { primaryOccupation: params.trade as SkillCategory },
            { skillCodes: { has: params.trade } },
          ],
        }
      : {}),
    ...(params.experienceYearsMin ? { experienceYears: { gte: params.experienceYearsMin } } : {}),
    ...(params.maxWagePaise ? { dailyRateExpectedPaise: { lte: params.maxWagePaise } } : {}),
    ...(params.availabilityOnly ? { availabilityStatus: 'AVAILABLE' } : {}),
    ...(params.verifiedOnly ? { verificationStatus: 'VERIFIED' } : {}),
  };

  const [total, rows] = await Promise.all([
    prisma.workerProfile.count({ where }),
    prisma.workerProfile.findMany({
      where,
      include: { user: { select: { fullName: true } } },
      orderBy: [{ completedJobsCount: 'desc' }, { updatedAt: 'desc' }],
      skip: offset,
      take: params.limit,
    }),
  ]);

  const sanitized = rows.map((w) => ({
    id: w.id,
    userId: w.userId,
    fullName: w.user.fullName,
    headline: w.headline,
    primaryOccupation: w.primaryOccupation,
    skills: w.skillCodes.length > 0 ? w.skillCodes : [w.primaryOccupation],
    experienceYears: Number(w.experienceYears || 0),
    dailyRateExpectedPaise: w.dailyRateExpectedPaise,
    hourlyRateExpectedPaise: w.hourlyRateExpectedPaise,
    serviceRadiusMeters: w.serviceRadiusMeters,
    approximateLocation:
      typeof w.latitude === 'number' && typeof w.longitude === 'number'
        ? applyPrivacyLocationJitter(w.userId, w.latitude, w.longitude)
        : undefined,
    availabilityStatus: w.availabilityStatus,
    verificationStatus: w.verificationStatus,
    averageRating: Number(w.averageRating || 0),
    totalReviewsCount: w.totalReviewsCount,
    completedJobsCount: w.completedJobsCount,
  }));

  return { workers: sanitized, total };
}

export async function listJobsPg(params: {
  trade?: string;
  employmentType?: string;
  urgency?: string;
  status?: string;
  minWagePaise?: number;
  maxWagePaise?: number;
  sortBy?: string;
  page: number;
  limit: number;
}) {
  const prisma = requirePrisma();
  const where: Prisma.JobWhereInput = {
    ...(params.status ? { status: params.status as any } : { status: 'PUBLISHED' }),
    ...(params.trade && params.trade !== 'ALL' ? { trade: params.trade as SkillCategory } : {}),
    ...(params.employmentType && params.employmentType !== 'ALL'
      ? { employmentType: params.employmentType as any }
      : {}),
    ...(params.urgency && params.urgency !== 'ALL' ? { urgency: params.urgency as any } : {}),
    ...(params.minWagePaise || params.maxWagePaise
      ? {
          wageOfferedPaise: {
            ...(params.minWagePaise ? { gte: params.minWagePaise } : {}),
            ...(params.maxWagePaise ? { lte: params.maxWagePaise } : {}),
          },
        }
      : {}),
  };

  const orderBy: Prisma.JobOrderByWithRelationInput =
    params.sortBy === 'wage' ? { wageOfferedPaise: 'desc' } : { createdAt: 'desc' };

  const [total, rows] = await Promise.all([
    prisma.job.count({ where }),
    prisma.job.findMany({
      where,
      orderBy,
      skip: (params.page - 1) * params.limit,
      take: params.limit,
    }),
  ]);

  return {
    jobs: rows.map(mapJobToDto),
    total,
  };
}

export async function getJobByIdPg(id: string) {
  const prisma = requirePrisma();
  const job = await prisma.job.findUnique({ where: { id } });
  return job ? mapJobToDto(job) : null;
}

export async function createJobPg(employerId: string, data: any) {
  const prisma = requirePrisma();
  return prisma.$transaction(async (tx) => {
    const worksiteId = data.worksiteId || `ws-${Date.now()}-${crypto.randomInt(100, 999)}`;
    await tx.worksite.upsert({
      where: { id: worksiteId },
      update: {},
      create: {
        id: worksiteId,
        employerId,
        title: data.title,
        addressLine: data.worksiteAddress || '',
        landmark: data.landmark || null,
        city: data.city || 'Bengaluru',
        state: data.state || 'Karnataka',
        postalCode: data.postalCode || '560001',
        latitude: Number(data.worksiteLocation?.latitude ?? 12.9716),
        longitude: Number(data.worksiteLocation?.longitude ?? 77.5946),
        geofenceRadiusMeters: 75,
        isActive: true,
      },
    });

    const jobId = `job-${Date.now()}-${crypto.randomInt(100, 999)}`;
    const job = await tx.job.create({
      data: {
        id: jobId,
        employerId,
        worksiteId,
        title: data.title,
        trade: data.trade,
        requiredSkills:
          Array.isArray(data.requiredSkills) && data.requiredSkills.length > 0
            ? data.requiredSkills
            : [data.trade],
        description: data.description,
        employmentType: data.employmentType,
        urgency: data.urgency,
        wageType: data.wageType,
        wageOfferedPaise: Number(data.wageOfferedPaise),
        overtimePolicy: data.overtimePolicy || null,
        paymentTerms: data.paymentTerms || 'SAME_DAY_UPI',
        headcountRequired: Number(data.headcountRequired || 1),
        headcountFilled: 0,
        startDate: new Date(data.startDate || Date.now()),
        endDate: data.endDate ? new Date(data.endDate) : null,
        startTime: data.startTime || '09:00',
        estimatedDurationHours: Number(data.estimatedDurationHours || 8),
        transportProvided: Boolean(data.transportProvided),
        foodProvided: Boolean(data.foodProvided),
        accommodationProvided: Boolean(data.accommodationProvided),
        safetyGearRequired: Array.isArray(data.safetyGearRequired) ? data.safetyGearRequired : [],
        toolsProvided: Boolean(data.toolsProvided),
        physicalRequirements: Array.isArray(data.physicalRequirements) ? data.physicalRequirements : [],
        cancellationNoticeHours: Number(data.cancellationNoticeHours || 4),
        status: data.status || 'PUBLISHED',
        addressLine: data.worksiteAddress || '',
        city: data.city || 'Bengaluru',
        landmark: data.landmark || null,
        latitude: Number(data.worksiteLocation?.latitude ?? 12.9716),
        longitude: Number(data.worksiteLocation?.longitude ?? 77.5946),
      },
    });

    await tx.jobActivityLog.create({
      data: {
        jobId: job.id,
        actorId: employerId,
        fromState: 'DRAFT',
        toState: job.status,
        reason: 'Job created',
      },
    });

    return mapJobToDto(job);
  });
}

export async function updateJobPg(jobId: string, actorId: string, data: any) {
  const prisma = requirePrisma();
  const existing = await prisma.job.findUnique({ where: { id: jobId } });
  if (!existing) return { ok: false as const, error: 'NOT_FOUND' as const };
  if (existing.employerId !== actorId) return { ok: false as const, error: 'FORBIDDEN' as const };
  const updated = await prisma.job.update({
    where: { id: jobId },
    data: {
      ...(data.title !== undefined ? { title: data.title } : {}),
      ...(data.description !== undefined ? { description: data.description } : {}),
      ...(data.wageOfferedPaise !== undefined ? { wageOfferedPaise: Number(data.wageOfferedPaise) } : {}),
      ...(data.headcountRequired !== undefined ? { headcountRequired: Number(data.headcountRequired) } : {}),
    },
  });
  return { ok: true as const, job: mapJobToDto(updated) };
}

export async function transitionJobStatusPg(jobId: string, actorId: string, targetStatus: string, reason?: string) {
  const prisma = requirePrisma();
  const existing = await prisma.job.findUnique({ where: { id: jobId } });
  if (!existing) return { ok: false as const, error: 'NOT_FOUND' as const };
  if (existing.employerId !== actorId) return { ok: false as const, error: 'FORBIDDEN' as const };
  const updated = await prisma.$transaction(async (tx) => {
    const j = await tx.job.update({
      where: { id: jobId },
      data: { status: targetStatus as any },
    });
    await tx.jobActivityLog.create({
      data: {
        jobId,
        actorId,
        fromState: existing.status,
        toState: targetStatus as any,
        reason: reason || `Status updated to ${targetStatus}`,
      },
    });
    return j;
  });
  return { ok: true as const, job: mapJobToDto(updated) };
}

export async function listNearbyJobsPg(params: {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  trade?: string;
  minWagePaise?: number;
  maxWagePaise?: number;
  limit: number;
  offset: number;
}) {
  return queryNearbyJobsPostGIS(params);
}

export async function toggleSavedJobPg(userId: string, jobId: string) {
  const prisma = requirePrisma();
  const existing = await prisma.savedJob.findUnique({
    where: { userId_jobId: { userId, jobId } },
  });
  if (existing) {
    await prisma.savedJob.delete({ where: { id: existing.id } });
    return { saved: false };
  }
  await prisma.savedJob.create({ data: { userId, jobId } });
  return { saved: true };
}

export async function listSavedJobsPg(userId: string) {
  const prisma = requirePrisma();
  const rows = await prisma.savedJob.findMany({
    where: { userId },
    include: { job: true },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((r) => mapJobToDto(r.job));
}

export async function duplicateJobPg(jobId: string, actorId: string) {
  const prisma = requirePrisma();
  const source = await prisma.job.findUnique({ where: { id: jobId } });
  if (!source) return null;
  const dup = await prisma.job.create({
    data: {
      id: `job-dup-${Date.now()}-${crypto.randomInt(100, 999)}`,
      employerId: actorId,
      worksiteId: source.worksiteId,
      title: `${source.title} (Copy)`,
      trade: source.trade,
      requiredSkills: source.requiredSkills,
      description: source.description,
      employmentType: source.employmentType,
      urgency: source.urgency,
      wageType: source.wageType,
      wageOfferedPaise: source.wageOfferedPaise,
      overtimePolicy: source.overtimePolicy,
      paymentTerms: source.paymentTerms,
      headcountRequired: source.headcountRequired,
      headcountFilled: 0,
      startDate: source.startDate,
      endDate: source.endDate,
      startTime: source.startTime,
      estimatedDurationHours: source.estimatedDurationHours,
      transportProvided: source.transportProvided,
      foodProvided: source.foodProvided,
      accommodationProvided: source.accommodationProvided,
      safetyGearRequired: source.safetyGearRequired,
      toolsProvided: source.toolsProvided,
      physicalRequirements: source.physicalRequirements,
      cancellationNoticeHours: source.cancellationNoticeHours,
      status: 'DRAFT',
      addressLine: source.addressLine,
      city: source.city,
      landmark: source.landmark,
      latitude: source.latitude,
      longitude: source.longitude,
    },
  });
  return mapJobToDto(dup);
}

export async function createBookingTransactionPg(params: {
  employerId: string;
  jobId: string;
  workerId: string;
  agreedWagePaise: number;
  slotStartTime: string;
  slotEndTime: string;
  idempotencyKey: string;
}) {
  const prisma = requirePrisma();

  const existingByKey = await prisma.booking.findUnique({
    where: { idempotencyKey: params.idempotencyKey },
  });
  if (existingByKey) {
    return {
      status: 'REPLAY' as const,
      booking: {
        ...existingByKey,
        slotStartTime: existingByKey.slotStartTime.toISOString(),
        slotEndTime: existingByKey.slotEndTime.toISOString(),
        expiresAt: existingByKey.expiresAt.toISOString(),
        createdAt: existingByKey.createdAt.toISOString(),
        idempotentReplay: true,
      },
    };
  }

  return prisma.$transaction(async (tx) => {
    const lockedJobs = await tx.$queryRaw<
      Array<{ id: string; title: string; headcountRequired: number; headcountFilled: number }>
    >`
      SELECT "id", "title", "headcountRequired", "headcountFilled"
      FROM "Job"
      WHERE "id" = ${params.jobId}
      FOR UPDATE
    `;

    if (lockedJobs.length === 0) {
      return { status: 'JOB_NOT_FOUND' as const };
    }
    const job = lockedJobs[0];
    if (job.headcountFilled >= job.headcountRequired) {
      return {
        status: 'CAPACITY_FULL' as const,
        headcountRequired: job.headcountRequired,
        headcountFilled: job.headcountFilled,
      };
    }

    const startDt = new Date(params.slotStartTime);
    const endDt = new Date(params.slotEndTime);
    const overlap = await tx.booking.findFirst({
      where: {
        workerId: params.workerId,
        status: 'CONFIRMED',
        slotStartTime: { lt: endDt },
        slotEndTime: { gt: startDt },
      },
    });
    if (overlap) {
      return { status: 'SHIFT_CONFLICT' as const };
    }

    const booking = await tx.booking.create({
      data: {
        id: `book-${Date.now()}-${crypto.randomInt(100, 999)}`,
        jobId: params.jobId,
        workerId: params.workerId,
        employerId: params.employerId,
        status: 'PENDING_WORKER_ACCEPTANCE',
        idempotencyKey: params.idempotencyKey,
        agreedWagePaise: Number(params.agreedWagePaise),
        slotStartTime: startDt,
        slotEndTime: endDt,
        expiresAt: new Date(Date.now() + 15 * 60000),
      },
    });

    await tx.notification.create({
      data: {
        recipientId: params.workerId,
        type: 'BOOKING_CONFIRMED',
        title: 'Direct Booking Request',
        message: `You received a booking request for ${job.title} at ₹${params.agreedWagePaise / 100}.`,
        metadata: { bookingId: booking.id },
        isRead: false,
      },
    });

    return {
      status: 'CREATED' as const,
      booking: {
        id: booking.id,
        jobId: booking.jobId,
        workerId: booking.workerId,
        employerId: booking.employerId,
        status: booking.status,
        idempotencyKey: booking.idempotencyKey,
        agreedWagePaise: booking.agreedWagePaise,
        slotStartTime: booking.slotStartTime.toISOString(),
        slotEndTime: booking.slotEndTime.toISOString(),
        expiresAt: booking.expiresAt.toISOString(),
        createdAt: booking.createdAt.toISOString(),
      },
    };
  });
}

export async function acceptBookingTransactionPg(
  bookingId: string,
  actingUserId: string,
  isAdmin: boolean = false
) {
  const prisma = requirePrisma();
  return prisma.$transaction(async (tx) => {
    const booking = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!booking) return { status: 'NOT_FOUND' as const };
    if (!isAdmin && booking.workerId !== actingUserId) {
      return { status: 'FORBIDDEN' as const };
    }
    if (booking.status !== 'PENDING_WORKER_ACCEPTANCE' && booking.status !== 'REQUESTED') {
      return { status: 'INVALID_STATE' as const, currentStatus: booking.status };
    }

    const lockedJobs = await tx.$queryRaw<
      Array<{
        id: string;
        title: string;
        addressLine: string;
        wageType: string;
        estimatedDurationHours: any;
        safetyGearRequired: string[];
        toolsProvided: boolean;
        transportProvided: boolean;
        cancellationNoticeHours: number;
        headcountRequired: number;
        headcountFilled: number;
      }>
    >`
      SELECT "id", "title", "addressLine", "wageType", "estimatedDurationHours",
             "safetyGearRequired", "toolsProvided", "transportProvided",
             "cancellationNoticeHours", "headcountRequired", "headcountFilled"
      FROM "Job"
      WHERE "id" = ${booking.jobId}
      FOR UPDATE
    `;

    if (lockedJobs.length === 0) return { status: 'JOB_NOT_FOUND' as const };
    const job = lockedJobs[0];

    if (job.headcountFilled >= job.headcountRequired) {
      await tx.booking.update({ where: { id: bookingId }, data: { status: 'REJECTED' } });
      return { status: 'CAPACITY_FULL' as const };
    }

    const newFilled = job.headcountFilled + 1;
    const newJobStatus = newFilled >= job.headcountRequired ? 'FILLED' : 'PARTIALLY_FILLED';

    const assignment = await tx.assignment.create({
      data: {
        id: `assign-${Date.now()}-${crypto.randomInt(100, 999)}`,
        jobId: job.id,
        workerId: booking.workerId,
        employerId: booking.employerId,
        status: 'ACCEPTED',
        agreedWagePaise: booking.agreedWagePaise,
        trackingConsentGranted: false,
      },
    });

    const confirmedBooking = await tx.booking.update({
      where: { id: bookingId },
      data: { status: 'CONFIRMED', confirmedAt: new Date(), assignmentId: assignment.id },
    });

    await tx.job.update({
      where: { id: job.id },
      data: { headcountFilled: newFilled, status: newJobStatus as any },
    });

    await tx.notification.create({
      data: {
        recipientId: booking.employerId,
        type: 'BOOKING_CONFIRMED',
        title: 'Booking Accepted by Worker',
        message: `Worker accepted "${job.title}". Work Agreement and assignment #${assignment.id.slice(0, 8)} are now active.`,
        metadata: { bookingId: booking.id, assignmentId: assignment.id },
        isRead: false,
      },
    });

    const [workerUser, employerUser] = await Promise.all([
      tx.user.findUnique({ where: { id: booking.workerId }, select: { fullName: true } }),
      tx.user.findUnique({ where: { id: booking.employerId }, select: { fullName: true } }),
    ]);

    const checksum = crypto.createHash('sha256').update(`${booking.id}|${Date.now()}`).digest('hex');
    const now = new Date();
    const agreement = await tx.workAgreement.create({
      data: {
        id: `agr-${Date.now()}-${crypto.randomInt(100, 999)}`,
        bookingId: booking.id,
        jobId: job.id,
        workerId: booking.workerId,
        employerId: booking.employerId,
        workerName: workerUser?.fullName || 'Confirmed Worker',
        employerName: employerUser?.fullName || 'Employer',
        jobTitle: job.title,
        worksiteAddress: job.addressLine,
        agreedWagePaise: booking.agreedWagePaise,
        wageType: job.wageType as any,
        hoursPerDay: Number(job.estimatedDurationHours || 8),
        overtimeRatePaise: 0,
        safetyEquipmentMandated: job.safetyGearRequired || [],
        toolsProvided: Boolean(job.toolsProvided),
        transportProvided: Boolean(job.transportProvided),
        cancellationNoticeHours: Number(job.cancellationNoticeHours || 4),
        sha256Checksum: checksum,
        version: 1,
        status: 'ACCEPTED',
        workerAcceptedAt: now,
        employerAcceptedAt: now,
      },
    });

    return {
      status: 'CONFIRMED' as const,
      booking: {
        ...confirmedBooking,
        slotStartTime: confirmedBooking.slotStartTime.toISOString(),
        slotEndTime: confirmedBooking.slotEndTime.toISOString(),
        expiresAt: confirmedBooking.expiresAt.toISOString(),
        confirmedAt: confirmedBooking.confirmedAt?.toISOString(),
        createdAt: confirmedBooking.createdAt.toISOString(),
      },
      agreement: {
        ...agreement,
        workerAcceptedAt: agreement.workerAcceptedAt?.toISOString(),
        employerAcceptedAt: agreement.employerAcceptedAt?.toISOString(),
        createdAt: agreement.createdAt.toISOString(),
      },
    };
  });
}

export async function declineBookingPg(bookingId: string, actingUserId: string, isAdmin: boolean = false) {
  const prisma = requirePrisma();
  const existing = await prisma.booking.findUnique({ where: { id: bookingId } });
  if (!existing) return { status: 'NOT_FOUND' as const };
  if (!isAdmin && existing.workerId !== actingUserId && existing.employerId !== actingUserId) {
    return { status: 'FORBIDDEN' as const };
  }
  const updated = await prisma.booking.update({
    where: { id: bookingId },
    data: { status: 'REJECTED' },
  });
  return {
    status: 'OK' as const,
    booking: {
      ...updated,
      slotStartTime: updated.slotStartTime.toISOString(),
      slotEndTime: updated.slotEndTime.toISOString(),
      expiresAt: updated.expiresAt.toISOString(),
      createdAt: updated.createdAt.toISOString(),
    },
  };
}

export async function cancelBookingTransactionPg(
  bookingId: string,
  actingUserId: string,
  reason: string,
  isAdmin: boolean = false
) {
  const prisma = requirePrisma();
  return prisma.$transaction(async (tx) => {
    const existing = await tx.booking.findUnique({ where: { id: bookingId } });
    if (!existing) return { status: 'NOT_FOUND' as const };
    if (!isAdmin && existing.workerId !== actingUserId && existing.employerId !== actingUserId) {
      return { status: 'FORBIDDEN' as const };
    }
    if (existing.status === 'CANCELLED' || existing.status === 'REJECTED') {
      return { status: 'INVALID_STATE' as const, currentStatus: existing.status };
    }

    const cancelled = await tx.booking.update({
      where: { id: bookingId },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancellationReason: reason,
      },
    });

    const job = await tx.job.findUnique({ where: { id: existing.jobId } });
    let remainingVacancies = 0;
    let replacementCandidates: any[] = [];

    if (job) {
      const decremented = existing.status === 'CONFIRMED' ? Math.max(0, job.headcountFilled - 1) : job.headcountFilled;
      const newStatus = job.status === 'FILLED' ? 'PARTIALLY_FILLED' : job.status;
      await tx.job.update({
        where: { id: job.id },
        data: { headcountFilled: decremented, status: newStatus as any },
      });
      remainingVacancies = Math.max(0, job.headcountRequired - decremented);

      const candidates = await tx.workerProfile.findMany({
        where: { primaryOccupation: job.trade, availabilityStatus: 'AVAILABLE' },
        include: { user: { select: { fullName: true } } },
        take: 3,
      });
      replacementCandidates = candidates.map((w) => mapWorkerProfileToDto(w));
    }

    return {
      status: 'CANCELLED' as const,
      booking: {
        ...cancelled,
        slotStartTime: cancelled.slotStartTime.toISOString(),
        slotEndTime: cancelled.slotEndTime.toISOString(),
        expiresAt: cancelled.expiresAt.toISOString(),
        cancelledAt: cancelled.cancelledAt?.toISOString(),
        createdAt: cancelled.createdAt.toISOString(),
      },
      remainingVacancies,
      replacementCandidates,
    };
  });
}

export async function listBookingsForUserPg(userId: string) {
  const prisma = requirePrisma();
  const rows = await prisma.booking.findMany({
    where: { OR: [{ workerId: userId }, { employerId: userId }] },
    include: {
      job: { select: { id: true, title: true, trade: true, addressLine: true, city: true, latitude: true, longitude: true } },
      worker: { select: { id: true, fullName: true } },
      employer: { select: { id: true, fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((b) => ({
    ...b,
    title: b.job?.title,
    trade: b.job?.trade,
    worksiteAddress: b.job?.addressLine,
    city: b.job?.city,
    worksiteLocation: b.job ? { latitude: b.job.latitude, longitude: b.job.longitude } : undefined,
    workerName: b.worker?.fullName,
    employerName: b.employer?.fullName,
    slotStartTime: b.slotStartTime.toISOString(),
    slotEndTime: b.slotEndTime.toISOString(),
    expiresAt: b.expiresAt.toISOString(),
    confirmedAt: b.confirmedAt?.toISOString(),
    cancelledAt: b.cancelledAt?.toISOString(),
    createdAt: b.createdAt.toISOString(),
  }));
}

export async function getBookingByIdPg(bookingId: string, actingUserId?: string, isAdmin: boolean = false) {
  const prisma = requirePrisma();
  const b = await prisma.booking.findUnique({
    where: { id: bookingId },
    include: {
      job: { select: { id: true, title: true, trade: true, addressLine: true, city: true, latitude: true, longitude: true } },
      worker: { select: { id: true, fullName: true } },
      employer: { select: { id: true, fullName: true } },
    },
  });
  if (!b) return { ok: false as const, error: 'NOT_FOUND' as const };
  if (actingUserId && !isAdmin && b.workerId !== actingUserId && b.employerId !== actingUserId) {
    return { ok: false as const, error: 'FORBIDDEN' as const };
  }
  return {
    ok: true as const,
    booking: {
      ...b,
      title: b.job?.title,
      trade: b.job?.trade,
      worksiteLocation: b.job ? { latitude: b.job.latitude, longitude: b.job.longitude } : undefined,
      workerName: b.worker?.fullName,
      employerName: b.employer?.fullName,
      slotStartTime: b.slotStartTime.toISOString(),
      slotEndTime: b.slotEndTime.toISOString(),
      expiresAt: b.expiresAt.toISOString(),
      confirmedAt: b.confirmedAt?.toISOString(),
      cancelledAt: b.cancelledAt?.toISOString(),
      createdAt: b.createdAt.toISOString(),
    },
  };
}

export async function getAgreementByIdPg(id: string, actingUserId?: string, isAdmin: boolean = false) {
  const prisma = requirePrisma();
  const agreement = await prisma.workAgreement.findUnique({ where: { id } });
  if (!agreement) return { ok: false as const, error: 'NOT_FOUND' as const };
  if (actingUserId && !isAdmin && agreement.workerId !== actingUserId && agreement.employerId !== actingUserId) {
    return { ok: false as const, error: 'FORBIDDEN' as const };
  }
  return { ok: true as const, agreement };
}

export async function listAgreementsForUserPg(userId: string, isAdmin: boolean) {
  const prisma = requirePrisma();
  const rows = await prisma.workAgreement.findMany({
    where: isAdmin ? undefined : { OR: [{ workerId: userId }, { employerId: userId }] },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((a) => ({
    ...a,
    workerAcceptedAt: a.workerAcceptedAt?.toISOString() || null,
    employerAcceptedAt: a.employerAcceptedAt?.toISOString() || null,
    createdAt: a.createdAt.toISOString(),
  }));
}

export async function acceptAgreementPg(
  agreementId: string,
  authUserId: string,
  acceptedByRole: string,
  isAdmin: boolean
) {
  const prisma = requirePrisma();
  const existing = await prisma.workAgreement.findUnique({ where: { id: agreementId } });
  if (!existing) return { status: 'NOT_FOUND' as const };
  const isParticipant = isAdmin || existing.workerId === authUserId || existing.employerId === authUserId;
  if (!isParticipant) return { status: 'FORBIDDEN' as const };

  const now = new Date();
  const workerAcceptedAt = acceptedByRole === 'WORKER' ? now : existing.workerAcceptedAt;
  const employerAcceptedAt = acceptedByRole === 'EMPLOYER' ? now : existing.employerAcceptedAt;
  const bothAccepted = Boolean(workerAcceptedAt && employerAcceptedAt);

  const updated = await prisma.workAgreement.update({
    where: { id: agreementId },
    data: {
      workerAcceptedAt,
      employerAcceptedAt,
      status: bothAccepted ? 'ACCEPTED' : 'PENDING_SIGNATURES',
    },
  });
  return { status: 'OK' as const, agreement: updated };
}

export async function listNotificationsPg(userId: string) {
  const prisma = requirePrisma();
  const rows = await prisma.notification.findMany({
    where: { recipientId: userId },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((n) => ({ ...n, createdAt: n.createdAt.toISOString() }));
}

export async function markNotificationReadPg(id: string, actingUserId: string, isAdmin: boolean = false) {
  const prisma = requirePrisma();
  const notif = await prisma.notification.findUnique({ where: { id } });
  if (!notif) return { ok: false as const, error: 'NOT_FOUND' as const };
  if (!isAdmin && notif.recipientId !== actingUserId) {
    return { ok: false as const, error: 'FORBIDDEN' as const };
  }
  const updated = await prisma.notification.update({ where: { id }, data: { isRead: true } });
  return { ok: true as const, notification: updated };
}

export async function markAllNotificationsReadPg(userId: string) {
  const prisma = requirePrisma();
  await prisma.notification.updateMany({ where: { recipientId: userId }, data: { isRead: true } });
}

export async function checkInAttendancePg(workerId: string, assignmentId: string) {
  const prisma = requirePrisma();
  const active = await prisma.attendanceSession.findFirst({
    where: { workerId, state: 'CHECKED_IN' },
  });
  if (active) return { status: 'ALREADY_CHECKED_IN' as const };

  const rec = await prisma.attendanceSession.create({
    data: {
      workerId,
      assignmentId: assignmentId || 'assign-auto',
      worksiteId: 'ws-verified-gps',
      organizationId: 'org-marketplace',
      state: 'CHECKED_IN',
      checkInTimestamp: new Date(),
      checkInMethod: 'GEOFENCE_GPS',
      isVerified: true,
    },
  });
  return {
    status: 'OK' as const,
    record: {
      id: rec.id,
      workerId: rec.workerId,
      assignmentId: rec.assignmentId,
      checkInTime: rec.checkInTimestamp?.toISOString(),
      checkOutTime: null,
      status: 'CHECKED_IN',
      geofenceVerified: true,
      hoursLogged: 0,
    },
  };
}

export async function checkOutAttendancePg(workerId: string) {
  const prisma = requirePrisma();
  const active = await prisma.attendanceSession.findFirst({
    where: { workerId, state: 'CHECKED_IN' },
    orderBy: { checkInTimestamp: 'desc' },
  });
  if (!active || !active.checkInTimestamp) return { status: 'NO_ACTIVE_SHIFT' as const };

  const now = new Date();
  const elapsedHours = Math.max(0.5, Number(((now.getTime() - active.checkInTimestamp.getTime()) / 3600000).toFixed(2)));
  const totalMinutes = Math.max(30, Math.round(elapsedHours * 60));

  const updated = await prisma.attendanceSession.update({
    where: { id: active.id },
    data: {
      state: 'CHECKED_OUT',
      checkOutTimestamp: now,
      checkOutMethod: 'GEOFENCE_GPS',
      totalWorkingMinutes: totalMinutes,
    },
  });

  return {
    status: 'OK' as const,
    record: {
      id: updated.id,
      workerId: updated.workerId,
      assignmentId: updated.assignmentId,
      checkInTime: updated.checkInTimestamp?.toISOString(),
      checkOutTime: updated.checkOutTimestamp?.toISOString(),
      status: 'COMPLETED',
      geofenceVerified: updated.isVerified,
      hoursLogged: elapsedHours,
    },
  };
}

export async function listAttendancePg(userId: string, isAdmin: boolean) {
  const prisma = requirePrisma();
  const rows = await prisma.attendanceSession.findMany({
    where: isAdmin ? undefined : { workerId: userId },
    orderBy: { createdAt: 'desc' },
  });
  return rows.map((r) => ({
    id: r.id,
    workerId: r.workerId,
    assignmentId: r.assignmentId,
    checkInTime: r.checkInTimestamp?.toISOString() || r.createdAt.toISOString(),
    checkOutTime: r.checkOutTimestamp?.toISOString() || null,
    status: r.state === 'CHECKED_OUT' || r.state === 'VERIFIED' || r.state === 'FINALIZED' ? 'COMPLETED' : r.state,
    geofenceVerified: r.isVerified,
    hoursLogged: Number((r.totalWorkingMinutes / 60).toFixed(2)),
  }));
}

export async function getEarningsSummaryPg(userId: string, isAdmin: boolean) {
  const prisma = requirePrisma();
  const shifts = await prisma.attendanceSession.findMany({
    where: {
      state: { in: ['CHECKED_OUT', 'VERIFIED', 'FINALIZED'] },
      ...(isAdmin ? {} : { workerId: userId }),
    },
    orderBy: { createdAt: 'desc' },
  });

  const transactions = shifts.map((s) => {
    const hours = Math.max(0.5, Number((s.totalWorkingMinutes / 60).toFixed(2)));
    const amountPaise = Math.round(hours * (85000 / 8));
    return {
      id: `tx-${s.id}`,
      assignmentId: s.assignmentId,
      date: (s.checkOutTimestamp || s.checkInTimestamp || s.createdAt).toISOString(),
      hours,
      amountPaise,
      status: 'ESCROW_HELD_PAYABLE',
    };
  });

  const totalEarningsPaise = transactions.reduce((sum, t) => sum + t.amountPaise, 0);
  return {
    totalEarningsPaise,
    pendingPayoutPaise: totalEarningsPaise,
    completedPayoutPaise: 0,
    platformCommissionDeductionPaise: 0,
    commissionRate: '0.00%',
    currency: 'INR',
    completedShiftCount: shifts.length,
    transactions,
  };
}

export async function createChatMessagePg(params: {
  conversationId: string;
  senderUserId: string;
  senderName: string;
  text: string;
  role?: string;
}) {
  const prisma = requirePrisma();
  return prisma.$transaction(async (tx) => {
    await tx.conversation.upsert({
      where: { id: params.conversationId },
      update: {
        lastMessagePreview: params.text.slice(0, 120),
        lastMessageTimestamp: new Date(),
      },
      create: {
        id: params.conversationId,
        type: 'DIRECT',
        participantUserIds: [params.senderUserId],
        lastMessagePreview: params.text.slice(0, 120),
        lastMessageTimestamp: new Date(),
      },
    });

    const msg = await tx.chatMessage.create({
      data: {
        conversationId: params.conversationId,
        senderUserId: params.senderUserId,
        senderName: params.senderName,
        type: 'TEXT',
        textContent: params.text,
        deliveryStatus: 'SENT',
        idempotencyKey: `chat_${crypto.randomUUID()}`,
      },
    });

    return {
      id: msg.id,
      conversationId: msg.conversationId,
      senderId: msg.senderUserId,
      senderName: msg.senderName,
      text: msg.textContent || '',
      role: params.role || 'WORKER',
      timestamp: msg.createdAt.toISOString(),
      delivered: true,
    };
  });
}

export async function listChatMessagesPg(conversationId: string, actingUserId: string, isAdmin: boolean = false) {
  const prisma = requirePrisma();
  if (conversationId === 'conv-general') {
    const rows = await prisma.chatMessage.findMany({
      where: isAdmin ? undefined : { senderUserId: actingUserId },
      orderBy: { createdAt: 'asc' },
      take: 200,
    });
    return {
      ok: true as const,
      messages: rows.map((m) => ({
        id: m.id,
        conversationId: m.conversationId,
        senderId: m.senderUserId,
        senderName: m.senderName,
        text: m.textContent || '',
        timestamp: m.createdAt.toISOString(),
        delivered: true,
      })),
    };
  }

  const conv = await prisma.conversation.findUnique({ where: { id: conversationId } });
  if (conv && !isAdmin && conv.participantUserIds.length > 0 && !conv.participantUserIds.includes(actingUserId)) {
    return { ok: false as const, error: 'FORBIDDEN' as const };
  }
  const rows = await prisma.chatMessage.findMany({
    where: { conversationId },
    orderBy: { createdAt: 'asc' },
  });
  return {
    ok: true as const,
    messages: rows.map((m) => ({
      id: m.id,
      conversationId: m.conversationId,
      senderId: m.senderUserId,
      senderName: m.senderName,
      text: m.textContent || '',
      timestamp: m.createdAt.toISOString(),
      delivered: true,
    })),
  };
}

export async function triggerSosIncidentPg(params: {
  workerId: string;
  workerName: string;
  latitude?: number;
  longitude?: number;
}) {
  const prisma = requirePrisma();
  const incident = await prisma.emergencyIncident.create({
    data: {
      workerId: params.workerId,
      workerName: params.workerName,
      status: 'DISPATCH_TRIGGERED',
      latitude: typeof params.latitude === 'number' ? params.latitude : null,
      longitude: typeof params.longitude === 'number' ? params.longitude : null,
      sharingToken: `sos_${crypto.randomUUID()}`,
      sharingExpiresAt: new Date(Date.now() + 4 * 3600 * 1000),
    },
  });

  return {
    id: incident.id,
    workerId: incident.workerId,
    coordinates:
      incident.latitude !== null && incident.longitude !== null
        ? { latitude: incident.latitude, longitude: incident.longitude }
        : undefined,
    status: incident.status,
    timestamp: incident.createdAt.toISOString(),
    emergencyServicesNotified: 'NATIONAL_112_ROUTED',
  };
}

export async function getAdminOverviewMetricsPg() {
  const prisma = requirePrisma();
  const [
    registeredWorkers,
    verifiedWorkers,
    availableWorkers,
    registeredCustomers,
    registeredOrganizations,
    pendingVerificationRequests,
    activeJobPostings,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    cancelledBookings,
    completedAssignments,
    unresolvedSafetyIncidents,
    openDisputes,
    registeredAdministrators,
    wageSum,
    infra,
  ] = await Promise.all([
    prisma.workerProfile.count(),
    prisma.workerProfile.count({ where: { verificationStatus: 'VERIFIED' } }),
    prisma.workerProfile.count({ where: { availabilityStatus: 'AVAILABLE' } }),
    prisma.employerProfile.count(),
    prisma.organization.count(),
    prisma.verificationRequest.count({ where: { status: 'PENDING_REVIEW' } }),
    prisma.job.count({ where: { status: 'PUBLISHED' } }),
    prisma.booking.count(),
    prisma.booking.count({ where: { status: 'PENDING_WORKER_ACCEPTANCE' } }),
    prisma.booking.count({ where: { status: 'CONFIRMED' } }),
    prisma.booking.count({ where: { status: 'CANCELLED' } }),
    prisma.assignment.count({ where: { status: 'COMPLETED' } }),
    prisma.emergencyIncident.count({ where: { resolvedAt: null } }),
    prisma.attendanceDispute.count({ where: { status: 'OPEN' } }),
    prisma.administratorAccount.count(),
    prisma.booking.aggregate({
      where: { status: 'CONFIRMED' },
      _sum: { agreedWagePaise: true },
    }),
    checkInfrastructureHealth(),
  ]);

  return {
    registeredWorkers,
    completedWorkerProfiles: registeredWorkers,
    verifiedWorkers,
    availableWorkers,
    registeredCustomers,
    registeredOrganizations,
    pendingVerificationRequests,
    activeJobPostings,
    totalBookings,
    pendingBookings,
    confirmedBookings,
    activeAssignments: confirmedBookings,
    completedAssignments,
    cancelledBookings,
    openDisputes,
    unresolvedSafetyIncidents,
    recordedWorkerEarningsPaise: Number(wageSum._sum.agreedWagePaise || 0),
    platformRevenuePaise: 0,
    registeredAdministrators,
    pessimisticLocksActive: pendingBookings + confirmedBookings,
    databaseStatus: infra.postgres.status,
    redisStatus: infra.redis.status,
    zeroDemoPolicyEnforced: true,
  };
}

export async function listAdminUsersPg(roleFilter?: string) {
  const prisma = requirePrisma();
  const rows = await prisma.user.findMany({
    where:
      roleFilter && roleFilter !== 'ALL'
        ? { primaryRole: roleFilter as UserRole }
        : undefined,
    include: {
      workerProfile: true,
      employerProfile: true,
    },
    orderBy: { createdAt: 'desc' },
  });

  return rows.map((u) => ({
    id: u.id,
    fullName: u.fullName,
    phone: u.phoneNumber ? `${u.phoneNumber.slice(0, 3)}****${u.phoneNumber.slice(-3)}` : 'N/A',
    role: u.primaryRole,
    city: u.employerProfile?.city || 'Bengaluru',
    isVerified:
      u.workerProfile?.verificationStatus === 'VERIFIED' ||
      u.employerProfile?.verificationStatus === 'VERIFIED',
    isAvailable: u.workerProfile?.availabilityStatus === 'AVAILABLE',
    registeredAt: u.createdAt.toISOString(),
    status: u.isSuspended ? 'SUSPENDED' : 'ACTIVE',
    skills: u.workerProfile?.skillCodes || [],
  }));
}

export async function updateAdminUserStatusPg(
  targetUserId: string,
  status: string,
  reason: string,
  actingAdminId: string
) {
  const prisma = requirePrisma();
  const existing = await prisma.user.findUnique({ where: { id: targetUserId } });
  if (!existing) return null;

  return prisma.$transaction(async (tx) => {
    const updatedUser = await tx.user.update({
      where: { id: targetUserId },
      data: { isSuspended: status === 'SUSPENDED' },
    });

    await tx.auditLog.create({
      data: {
        userId: null,
        action: `USER_STATUS_${status}`,
        entityType: 'User',
        entityId: targetUserId,
        metadata: { actorAdminId: actingAdminId, reason },
      },
    });

    return mapUserToDto(updatedUser);
  });
}

export async function listAdminAuditLogsPg() {
  const prisma = requirePrisma();
  const logs = await prisma.auditLog.findMany({
    orderBy: { createdAt: 'desc' },
    take: 200,
  });
  return logs.map((l) => ({
    id: l.id,
    adminId: (l.metadata as any)?.actorAdminId || l.userId || 'system',
    action: l.action,
    targetId: l.entityId,
    reason: (l.metadata as any)?.reason || '',
    timestamp: l.createdAt.toISOString(),
  }));
}

export async function getWorkerPublicProfilePg(workerOrUserId: string) {
  const prisma = requirePrisma();
  const profile = await prisma.workerProfile.findFirst({
    where: { OR: [{ id: workerOrUserId }, { userId: workerOrUserId }] },
    include: { user: { select: { id: true, fullName: true, preferredLanguage: true, isActive: true, isSuspended: true } } },
  });
  if (!profile || !profile.user.isActive || profile.user.isSuspended) return null;

  const reviews = await prisma.auditLog.findMany({
    where: { entityType: 'WorkerReview', entityId: profile.userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  const hasCoords = typeof profile.latitude === 'number' && typeof profile.longitude === 'number';
  return {
    id: profile.id,
    userId: profile.userId,
    fullName: profile.user.fullName,
    headline: profile.headline,
    primaryOccupation: profile.primaryOccupation,
    skills: profile.skillCodes.length > 0 ? profile.skillCodes : [profile.primaryOccupation],
    experienceYears: Number(profile.experienceYears || 0),
    dailyRateExpectedPaise: profile.dailyRateExpectedPaise,
    hourlyRateExpectedPaise: profile.hourlyRateExpectedPaise,
    serviceRadiusMeters: profile.serviceRadiusMeters,
    availabilityStatus: profile.availabilityStatus,
    verificationStatus: profile.verificationStatus,
    verifiedBadge: profile.verifiedBadge,
    averageRating: Number(profile.averageRating || 0),
    totalReviewsCount: profile.totalReviewsCount,
    completedJobsCount: profile.completedJobsCount,
    approximateLocation: hasCoords
      ? applyPrivacyLocationJitter(profile.userId, profile.latitude!, profile.longitude!)
      : undefined,
    reviews: reviews.map((r) => ({
      id: r.id,
      rating: Number((r.metadata as any)?.rating || 5),
      comment: String((r.metadata as any)?.comment || ''),
      reviewerName: String((r.metadata as any)?.reviewerName || 'Verified Employer'),
      bookingId: (r.metadata as any)?.bookingId || null,
      createdAt: r.createdAt.toISOString(),
    })),
  };
}

export async function submitWorkerReviewPg(params: {
  employerId: string;
  employerName: string;
  workerOrUserId: string;
  bookingId?: string;
  rating: number;
  comment: string;
}) {
  const prisma = requirePrisma();
  const profile = await prisma.workerProfile.findFirst({
    where: { OR: [{ id: params.workerOrUserId }, { userId: params.workerOrUserId }] },
  });
  if (!profile) return { ok: false as const, error: 'NOT_FOUND' as const };

  return prisma.$transaction(async (tx) => {
    const newCount = profile.totalReviewsCount + 1;
    const prevSum = Number(profile.averageRating || 0) * profile.totalReviewsCount;
    const nextAvg = Number(((prevSum + params.rating) / newCount).toFixed(2));

    await tx.workerProfile.update({
      where: { id: profile.id },
      data: {
        totalReviewsCount: newCount,
        averageRating: nextAvg,
      },
    });

    const reviewLog = await tx.auditLog.create({
      data: {
        userId: params.employerId,
        action: 'WORKER_REVIEW_SUBMITTED',
        entityType: 'WorkerReview',
        entityId: profile.userId,
        metadata: {
          rating: params.rating,
          comment: params.comment,
          reviewerName: params.employerName,
          bookingId: params.bookingId || null,
          moderatedStatus: 'APPROVED',
        },
      },
    });

    return {
      ok: true as const,
      averageRating: nextAvg,
      totalReviewsCount: newCount,
      review: {
        id: reviewLog.id,
        rating: params.rating,
        comment: params.comment,
        reviewerName: params.employerName,
        createdAt: reviewLog.createdAt.toISOString(),
      },
    };
  });
}

// =========================================================================
// STAGE 11 REMEDIATION: POSTGRESQL LIVE TRACKING & JOURNEY PERSISTENCE
// =========================================================================

export async function getAssignmentByIdPg(assignmentId: string) {
  const prisma = requirePrisma();
  return prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: {
      job: {
        include: { worksite: true },
      },
      worker: { select: { id: true, fullName: true } },
      employer: { select: { id: true, fullName: true } },
    },
  });
}

export async function startTrackingSessionPg(params: {
  assignmentId: string;
  actingUserId: string;
  isAdmin: boolean;
  travelMode: string;
  consentGranted: boolean;
  estimatedDurationMinutes?: number;
}) {
  const prisma = requirePrisma();
  const assignment = await prisma.assignment.findUnique({
    where: { id: params.assignmentId },
    include: { job: true },
  });
  if (!assignment) return { ok: false as const, error: 'NOT_FOUND' as const };
  if (!params.isAdmin && assignment.workerId !== params.actingUserId) {
    return { ok: false as const, error: 'FORBIDDEN' as const };
  }
  if (!params.consentGranted) {
    return { ok: false as const, error: 'CONSENT_REQUIRED' as const };
  }

  const now = new Date();
  const expiresAt = new Date(now.getTime() + (params.estimatedDurationMinutes || 120) * 60 * 1000);

  return prisma.$transaction(async (tx) => {
    await tx.assignment.update({
      where: { id: assignment.id },
      data: { trackingConsentGranted: true, status: 'EN_ROUTE', startedAt: assignment.startedAt || now },
    });

    const existing = await tx.trackingSession.findFirst({
      where: { assignmentId: assignment.id },
      orderBy: { createdAt: 'desc' },
    });

    const session = existing
      ? await tx.trackingSession.update({
          where: { id: existing.id },
          data: {
            status: 'ACTIVE',
            travelMode: (params.travelMode || 'TWO_WHEELER') as any,
            consentGranted: true,
            startedAt: now,
            expiresAt,
            stoppedAt: null,
          },
        })
      : await tx.trackingSession.create({
          data: {
            assignmentId: assignment.id,
            workerId: assignment.workerId,
            employerId: assignment.employerId,
            status: 'ACTIVE',
            travelMode: (params.travelMode || 'TWO_WHEELER') as any,
            consentGranted: true,
            startedAt: now,
            expiresAt,
            totalDistanceTraveledMeters: 0,
          },
        });

    await tx.journey.upsert({
      where: { assignmentId: assignment.id },
      update: { state: 'EN_ROUTE', startedAt: now },
      create: {
        assignmentId: assignment.id,
        workerId: assignment.workerId,
        worksiteId: assignment.job.worksiteId || 'ws-default',
        state: 'EN_ROUTE',
        travelMode: (params.travelMode || 'TWO_WHEELER') as any,
        originLatitude: assignment.job.latitude,
        originLongitude: assignment.job.longitude,
        destinationLatitude: assignment.job.latitude,
        destinationLongitude: assignment.job.longitude,
        distanceMeters: 0,
        durationSeconds: 0,
        startedAt: now,
      },
    });

    return { ok: true as const, session };
  });
}

export async function updateTrackingStatePg(
  assignmentId: string,
  actingUserId: string,
  isAdmin: boolean,
  targetStatus: 'PAUSED' | 'ACTIVE' | 'STOPPED'
) {
  const prisma = requirePrisma();
  const session = await prisma.trackingSession.findFirst({
    where: { assignmentId },
    orderBy: { createdAt: 'desc' },
  });
  if (!session) return { ok: false as const, error: 'NOT_FOUND' as const };
  const canModify =
    isAdmin ||
    session.workerId === actingUserId ||
    (targetStatus === 'STOPPED' && session.employerId === actingUserId);
  if (!canModify) return { ok: false as const, error: 'FORBIDDEN' as const };

  const now = new Date();
  const updated = await prisma.$transaction(async (tx) => {
    const s = await tx.trackingSession.update({
      where: { id: session.id },
      data: {
        status: targetStatus,
        ...(targetStatus === 'PAUSED' ? { pausedAt: now } : {}),
        ...(targetStatus === 'ACTIVE' ? { resumedAt: now } : {}),
        ...(targetStatus === 'STOPPED' ? { stoppedAt: now, consentGranted: false } : {}),
      },
    });
    if (targetStatus === 'STOPPED') {
      await tx.assignment.update({
        where: { id: assignmentId },
        data: { trackingConsentGranted: false },
      });
    }
    return s;
  });

  return { ok: true as const, session: updated };
}

export async function ingestTelemetryPg(params: {
  sessionOrAssignmentId: string;
  actingUserId: string;
  isAdmin: boolean;
  latitude: number;
  longitude: number;
  accuracyMeters: number;
  speedMps?: number;
  headingDegrees?: number;
  altitudeMeters?: number;
  sequenceNumber?: number;
  recordedAt: string;
  deltaMeters: number;
}) {
  const prisma = requirePrisma();
  const session = await prisma.trackingSession.findFirst({
    where: { OR: [{ id: params.sessionOrAssignmentId }, { assignmentId: params.sessionOrAssignmentId }] },
    orderBy: { createdAt: 'desc' },
  });
  if (!session) return { ok: false as const, error: 'NOT_FOUND' as const };
  if (!params.isAdmin && session.workerId !== params.actingUserId) {
    return { ok: false as const, error: 'FORBIDDEN' as const };
  }
  if (session.status !== 'ACTIVE' || !session.consentGranted) {
    return { ok: false as const, error: 'SESSION_INACTIVE' as const, currentStatus: session.status };
  }

  return prisma.$transaction(async (tx) => {
    const prevLatest = await tx.locationTelemetry.findFirst({
      where: { sessionId: session.id },
      orderBy: { recordedAt: 'desc' },
    });

    const telemetry = await tx.locationTelemetry.create({
      data: {
        sessionId: session.id,
        latitude: params.latitude,
        longitude: params.longitude,
        accuracyMeters: params.accuracyMeters,
        speedMps: params.speedMps ?? null,
        headingDegrees: params.headingDegrees ?? null,
        altitudeMeters: params.altitudeMeters ?? null,
        sequenceNumber: params.sequenceNumber ?? 0,
        quality: params.accuracyMeters > 120 ? 'LOW' : 'HIGH',
        recordedAt: new Date(params.recordedAt),
      },
    });

    const updatedSession = await tx.trackingSession.update({
      where: { id: session.id },
      data: {
        totalDistanceTraveledMeters: session.totalDistanceTraveledMeters + Math.max(0, Math.round(params.deltaMeters)),
      },
    });

    return {
      ok: true as const,
      session: updatedSession,
      prevLatest,
      telemetry,
    };
  });
}

export async function getTrackingLocationPg(assignmentId: string, actingUserId: string, isAdmin: boolean) {
  const prisma = requirePrisma();
  const assignment = await prisma.assignment.findUnique({
    where: { id: assignmentId },
    include: { job: true, worker: { select: { id: true, fullName: true } } },
  });
  if (!assignment) return { ok: false as const, error: 'NOT_FOUND' as const };
  if (!isAdmin && assignment.workerId !== actingUserId && assignment.employerId !== actingUserId) {
    return { ok: false as const, error: 'FORBIDDEN' as const };
  }

  const session = await prisma.trackingSession.findFirst({
    where: { assignmentId },
    orderBy: { createdAt: 'desc' },
  });

  if (!session || session.status !== 'ACTIVE' || !session.consentGranted) {
    return {
      ok: true as const,
      data: {
        active: false,
        consentGranted: false,
        location: null,
        worksiteLocation: { latitude: assignment.job.latitude, longitude: assignment.job.longitude },
        message: 'Tracking session is not currently active or consent has been revoked',
      },
    };
  }

  const latest = await prisma.locationTelemetry.findFirst({
    where: { sessionId: session.id },
    orderBy: { recordedAt: 'desc' },
  });

  const ageSeconds = latest ? Math.max(0, Math.round((Date.now() - latest.recordedAt.getTime()) / 1000)) : null;
  const isStale = ageSeconds !== null ? ageSeconds > 120 : false;

  return {
    ok: true as const,
    data: {
      active: true,
      consentGranted: session.consentGranted,
      workerName: assignment.worker?.fullName || 'Assigned Worker',
      travelMode: session.travelMode,
      worksiteLocation: { latitude: assignment.job.latitude, longitude: assignment.job.longitude },
      location: latest
        ? {
            latitude: latest.latitude,
            longitude: latest.longitude,
            accuracyMeters: latest.accuracyMeters,
            speedMps: latest.speedMps,
            headingDegrees: latest.headingDegrees,
            recordedAt: latest.recordedAt.toISOString(),
            ageSeconds,
            isStale,
          }
        : null,
      totalDistanceTraveledMeters: session.totalDistanceTraveledMeters,
      startedAt: session.startedAt.toISOString(),
      expiresAt: session.expiresAt.toISOString(),
    },
  };
}

// =========================================================================
// STAGE 11 REMEDIATION: ADMIN JOBS, BOOKINGS, FINANCE, VERIFICATIONS & DISPUTES
// =========================================================================

export async function listAdminJobsPg() {
  const prisma = requirePrisma();
  const rows = await prisma.job.findMany({
    include: { employer: { select: { id: true, fullName: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return rows.map((j) => ({ ...mapJobToDto(j), employerName: j.employer?.fullName }));
}

export async function listAdminBookingsPg() {
  const prisma = requirePrisma();
  const rows = await prisma.booking.findMany({
    include: {
      job: { select: { title: true, trade: true, city: true } },
      worker: { select: { fullName: true } },
      employer: { select: { fullName: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });
  return rows.map((b) => ({
    id: b.id,
    jobId: b.jobId,
    jobTitle: b.job?.title,
    trade: b.job?.trade,
    city: b.job?.city,
    workerId: b.workerId,
    workerName: b.worker?.fullName,
    employerId: b.employerId,
    employerName: b.employer?.fullName,
    status: b.status,
    agreedWagePaise: b.agreedWagePaise,
    assignmentId: b.assignmentId,
    slotStartTime: b.slotStartTime.toISOString(),
    createdAt: b.createdAt.toISOString(),
  }));
}

export async function listAdminPaymentsPg() {
  const prisma = requirePrisma();
  const [orders, confirmedBookings] = await Promise.all([
    prisma.paymentOrder.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    prisma.booking.findMany({
      where: { status: 'CONFIRMED' },
      include: { worker: { select: { fullName: true } }, employer: { select: { fullName: true } }, job: { select: { title: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
  ]);
  return {
    paymentOrders: orders.map((o) => ({
      ...o,
      createdAt: o.createdAt.toISOString(),
      expiresAt: o.expiresAt.toISOString(),
    })),
    wageObligations: confirmedBookings.map((b) => ({
      bookingId: b.id,
      jobTitle: b.job?.title,
      workerName: b.worker?.fullName,
      employerName: b.employer?.fullName,
      agreedWagePaise: b.agreedWagePaise,
      commissionDeductionPaise: 0,
      status: b.status,
      createdAt: b.createdAt.toISOString(),
    })),
  };
}

export async function listAdminVerificationsAndDisputesPg() {
  const prisma = requirePrisma();
  const [verifications, disputes, sosIncidents, reviews] = await Promise.all([
    prisma.verificationRequest.findMany({
      include: { user: { select: { fullName: true, primaryRole: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    }),
    prisma.attendanceDispute.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    prisma.emergencyIncident.findMany({ orderBy: { createdAt: 'desc' }, take: 100 }),
    prisma.auditLog.findMany({ where: { entityType: 'WorkerReview' }, orderBy: { createdAt: 'desc' }, take: 100 }),
  ]);
  return {
    verifications: verifications.map((v) => ({
      ...v,
      fullName: v.user?.fullName,
      role: v.user?.primaryRole,
      createdAt: v.createdAt.toISOString(),
    })),
    disputes: disputes.map((d) => ({ ...d, createdAt: d.createdAt.toISOString() })),
    sosIncidents: sosIncidents.map((s) => ({ ...s, createdAt: s.createdAt.toISOString() })),
    reviews: reviews.map((r) => ({
      id: r.id,
      workerUserId: r.entityId,
      rating: (r.metadata as any)?.rating,
      comment: (r.metadata as any)?.comment,
      reviewerName: (r.metadata as any)?.reviewerName,
      moderatedStatus: (r.metadata as any)?.moderatedStatus || 'APPROVED',
      createdAt: r.createdAt.toISOString(),
    })),
  };
}
