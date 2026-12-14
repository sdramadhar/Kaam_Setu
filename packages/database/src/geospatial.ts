import crypto from 'node:crypto';
import { getPgPool } from './client.ts';

export interface SpatialWorkerMatch {
  id: string;
  userId: string;
  fullName: string;
  headline: string;
  primaryOccupation: string;
  skillCodes: string[];
  experienceYears: number;
  dailyRateExpectedPaise: number;
  hourlyRateExpectedPaise: number | null;
  availabilityStatus: string;
  verificationStatus: string;
  verifiedBadge: boolean;
  serviceRadiusMeters: number;
  averageRating: number;
  totalReviewsCount: number;
  completedJobsCount: number;
  distanceMeters: number;
  approximateLocation: {
    latitude: number;
    longitude: number;
    privacyJitterMeters: number;
  };
}

export interface SpatialJobMatch {
  id: string;
  employerId: string;
  title: string;
  trade: string;
  description: string;
  wageOfferedPaise: number;
  wageType: string;
  headcountRequired: number;
  headcountFilled: number;
  city: string;
  addressLine: string;
  status: string;
  startDate: string;
  startTime: string;
  latitude: number;
  longitude: number;
  distanceMeters: number;
}

/**
 * Deterministic 300m-500m privacy coordinate jitter so public worker searches never expose exact home locations.
 */
export function applyPrivacyLocationJitter(
  userId: string,
  latitude: number,
  longitude: number
): { latitude: number; longitude: number; privacyJitterMeters: number } {
  const hash = crypto.createHash('sha256').update(userId).digest();
  const radiusMeters = 300 + (hash[0] % 201); // 300m..500m
  const angleRad = ((hash[1] / 255) * Math.PI * 2);
  const dLat = (radiusMeters * Math.cos(angleRad)) / 111320;
  const cosLat = Math.max(0.1, Math.cos((latitude * Math.PI) / 180));
  const dLng = (radiusMeters * Math.sin(angleRad)) / (111320 * cosLat);
  return {
    latitude: Number((latitude + dLat).toFixed(5)),
    longitude: Number((longitude + dLng).toFixed(5)),
    privacyJitterMeters: radiusMeters,
  };
}

export async function queryNearbyWorkersPostGIS(params: {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  skillCode?: string;
  availableOnly?: boolean;
  maxWagePaise?: number;
  verifiedOnly?: boolean;
  limit?: number;
  offset?: number;
}): Promise<SpatialWorkerMatch[]> {
  const pool = getPgPool();
  if (!pool) {
    throw new Error('PostgreSQL pool unavailable for PostGIS worker discovery');
  }

  const {
    latitude,
    longitude,
    radiusMeters,
    skillCode,
    availableOnly = true,
    maxWagePaise,
    verifiedOnly = false,
    limit = 20,
    offset = 0,
  } = params;

  const conditions: string[] = [
    'u."isActive" = true',
    'u."isSuspended" = false',
    'w."locationConsentGranted" = true',
    'w."serviceGeography" IS NOT NULL',
    'ST_DWithin(w."serviceGeography", ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, LEAST($3, COALESCE(w."serviceRadiusMeters", 25000)))',
  ];
  const values: any[] = [longitude, latitude, Math.max(100, radiusMeters)];

  if (availableOnly) {
    conditions.push(`w."availabilityStatus" = 'AVAILABLE'`);
  }
  if (verifiedOnly) {
    conditions.push(`w."verificationStatus" = 'VERIFIED'`);
  }
  if (skillCode) {
    values.push(skillCode.toUpperCase());
    const idx = values.length;
    conditions.push(`(w."primaryOccupation"::text = $${idx} OR $${idx} = ANY(w."skillCodes"))`);
  }
  if (maxWagePaise && Number.isFinite(maxWagePaise)) {
    values.push(Math.round(maxWagePaise));
    conditions.push(`w."dailyRateExpectedPaise" <= $${values.length}`);
  }

  values.push(Math.min(100, Math.max(1, limit)), Math.max(0, offset));
  const limitIdx = values.length - 1;
  const offsetIdx = values.length;

  const sql = `
    SELECT
      w."id",
      w."userId",
      u."fullName",
      w."headline",
      w."primaryOccupation"::text AS "primaryOccupation",
      w."skillCodes",
      w."experienceYears"::float AS "experienceYears",
      w."dailyRateExpectedPaise",
      w."hourlyRateExpectedPaise",
      w."availabilityStatus"::text AS "availabilityStatus",
      w."verificationStatus"::text AS "verificationStatus",
      w."verifiedBadge",
      w."serviceRadiusMeters",
      w."averageRating"::float AS "averageRating",
      w."totalReviewsCount",
      w."completedJobsCount",
      w."latitude",
      w."longitude",
      ROUND(ST_Distance(w."serviceGeography", ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography))::int AS "distanceMeters"
    FROM "WorkerProfile" w
    INNER JOIN "User" u ON u."id" = w."userId"
    WHERE ${conditions.join(' AND ')}
    ORDER BY "distanceMeters" ASC, w."completedJobsCount" DESC, w."createdAt" ASC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

  const res = await pool.query(sql, values);
  return res.rows.map((row) => ({
    id: row.id,
    userId: row.userId,
    fullName: row.fullName,
    headline: row.headline,
    primaryOccupation: row.primaryOccupation,
    skillCodes: Array.isArray(row.skillCodes) ? row.skillCodes : [],
    experienceYears: Number(row.experienceYears || 0),
    dailyRateExpectedPaise: Number(row.dailyRateExpectedPaise || 0),
    hourlyRateExpectedPaise: row.hourlyRateExpectedPaise ? Number(row.hourlyRateExpectedPaise) : null,
    availabilityStatus: row.availabilityStatus,
    verificationStatus: row.verificationStatus,
    verifiedBadge: Boolean(row.verifiedBadge),
    serviceRadiusMeters: Number(row.serviceRadiusMeters || 5000),
    averageRating: Number(row.averageRating || 0),
    totalReviewsCount: Number(row.totalReviewsCount || 0),
    completedJobsCount: Number(row.completedJobsCount || 0),
    distanceMeters: Number(row.distanceMeters || 0),
    approximateLocation: applyPrivacyLocationJitter(
      row.userId,
      Number(row.latitude || latitude),
      Number(row.longitude || longitude)
    ),
  }));
}

export async function queryNearbyJobsPostGIS(params: {
  latitude: number;
  longitude: number;
  radiusMeters: number;
  trade?: string;
  minWagePaise?: number;
  maxWagePaise?: number;
  limit?: number;
  offset?: number;
}): Promise<SpatialJobMatch[]> {
  const pool = getPgPool();
  if (!pool) {
    throw new Error('PostgreSQL pool unavailable for PostGIS job discovery');
  }

  const {
    latitude,
    longitude,
    radiusMeters,
    trade,
    minWagePaise,
    maxWagePaise,
    limit = 20,
    offset = 0,
  } = params;

  const conditions: string[] = [
    `j."status" IN ('PUBLISHED', 'PARTIALLY_FILLED', 'SCHEDULED')`,
    `j."headcountFilled" < j."headcountRequired"`,
    `j."locationGeography" IS NOT NULL`,
    `ST_DWithin(j."locationGeography", ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography, $3)`,
  ];
  const values: any[] = [longitude, latitude, Math.max(100, radiusMeters)];

  if (trade) {
    values.push(trade.toUpperCase());
    conditions.push(`j."trade"::text = $${values.length}`);
  }
  if (minWagePaise && Number.isFinite(minWagePaise)) {
    values.push(Math.round(minWagePaise));
    conditions.push(`j."wageOfferedPaise" >= $${values.length}`);
  }
  if (maxWagePaise && Number.isFinite(maxWagePaise)) {
    values.push(Math.round(maxWagePaise));
    conditions.push(`j."wageOfferedPaise" <= $${values.length}`);
  }

  values.push(Math.min(100, Math.max(1, limit)), Math.max(0, offset));
  const limitIdx = values.length - 1;
  const offsetIdx = values.length;

  const sql = `
    SELECT
      j."id",
      j."employerId",
      j."title",
      j."trade"::text AS "trade",
      j."description",
      j."wageOfferedPaise",
      j."wageType"::text AS "wageType",
      j."headcountRequired",
      j."headcountFilled",
      j."city",
      j."addressLine",
      j."status"::text AS "status",
      j."startDate",
      j."startTime",
      j."latitude",
      j."longitude",
      ROUND(ST_Distance(j."locationGeography", ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography))::int AS "distanceMeters"
    FROM "Job" j
    WHERE ${conditions.join(' AND ')}
    ORDER BY "distanceMeters" ASC, j."createdAt" DESC
    LIMIT $${limitIdx} OFFSET $${offsetIdx}
  `;

  const res = await pool.query(sql, values);
  return res.rows.map((row) => ({
    id: row.id,
    employerId: row.employerId,
    title: row.title,
    trade: row.trade,
    description: row.description,
    wageOfferedPaise: Number(row.wageOfferedPaise),
    wageType: row.wageType,
    headcountRequired: Number(row.headcountRequired),
    headcountFilled: Number(row.headcountFilled),
    city: row.city,
    addressLine: row.addressLine,
    status: row.status,
    startDate: new Date(row.startDate).toISOString(),
    startTime: row.startTime,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    distanceMeters: Number(row.distanceMeters || 0),
  }));
}

export async function verifyWorksiteGeofencePostGIS(params: {
  worksiteLat: number;
  worksiteLng: number;
  workerLat: number;
  workerLng: number;
  radiusMeters: number;
}): Promise<{ distanceMeters: number; withinGeofence: boolean }> {
  const pool = getPgPool();
  if (!pool) {
    throw new Error('PostgreSQL pool unavailable for PostGIS geofence calculation');
  }
  const res = await pool.query<{ distance_meters: number }>(
    `SELECT ROUND(ST_Distance(
      ST_SetSRID(ST_MakePoint($1, $2), 4326)::geography,
      ST_SetSRID(ST_MakePoint($3, $4), 4326)::geography
    ))::int AS distance_meters`,
    [params.worksiteLng, params.worksiteLat, params.workerLng, params.workerLat]
  );
  const distanceMeters = Number(res.rows[0]?.distance_meters ?? 0);
  return {
    distanceMeters,
    withinGeofence: distanceMeters <= params.radiusMeters,
  };
}
