/**
 * Kaam Setu — Configuration Constants & System Defaults
 */

export const SYSTEM_CONFIG = {
  APP_NAME: 'Kaam Setu',
  TAGLINE: 'Connecting Skills. Creating Livelihoods.',
  INITIAL_MARKET: 'India',
  DEFAULT_LANGUAGE: 'en',
  SUPPORTED_LANGUAGES: ['en', 'hi', 'kn'] as const,

  // Authentication & Security Thresholds
  AUTH: {
    OTP_EXPIRATION_SECONDS: 180, // 3 minutes
    OTP_RESEND_COOLDOWN_SECONDS: 60, // 1 minute
    OTP_MAX_ATTEMPTS: 5,
    OTP_LOCKOUT_MINUTES: 15,
    OTP_LENGTH: 6,
    ACCESS_TOKEN_TTL_SECONDS: 900, // 15 minutes
    REFRESH_TOKEN_TTL_DAYS: 7,
    PASSWORD_MIN_LENGTH: 8,
    DEV_SANDBOX_OTP: '777888',
  },

  // Dispatch parameters
  DISPATCH_OFFER_TTL_SECONDS: 90,
  DEFAULT_SEARCH_RADIUS_METERS: 5000,
  MAX_SEARCH_RADIUS_METERS: 25000,
  GEOFENCE_RADIUS_METERS_DEFAULT: 75,
  PRIVACY_JITTER_METERS: 400,

  // Telemetry intervals
  LOCATION_UPDATE_INTERVAL_FAST_MS: 8000,
  LOCATION_UPDATE_INTERVAL_NORMAL_MS: 15000,
  LOCATION_UPDATE_INTERVAL_SLOW_MS: 30000,

  // Financial constants (in paise)
  MIN_DAILY_WAGE_PAISE: 65000, // ₹650 statutory minimum guidance
  MAX_DAILY_WAGE_PAISE: 500000, // ₹5,000 maximum daily task cap
  PLATFORM_FEE_WORKER_PAISE: 0, // Workers pay ZERO fees
  PLATFORM_FEE_EMPLOYER_PERCENTAGE: 0, // Free tier initial pilot

  // AI Matching Weights (must sum to 1.0)
  MATCH_WEIGHTS: {
    skillCompatibility: 0.3,
    locationProximity: 0.2,
    availability: 0.2,
    netEarningsFit: 0.15,
    workerPreferences: 0.1,
    experienceHistory: 0.05,
  },

  // Transit Cost Model for Net Earnings Optimizer
  TRANSIT_COST: {
    BASE_BUS_FARE_PAISE: 1000, // ₹10 base fare
    PER_KM_BUS_FARE_PAISE: 150, // ₹1.5 per km
    AVERAGE_BUS_SPEED_KMH: 18,
    WALKING_SPEED_KMH: 4.5,
  },
} as const;

/**
 * Calculates net estimated earnings after estimated transit costs
 */
export function calculateNetEarnings(
  grossWagePaise: number,
  distanceMeters: number
): { netEarningsPaise: number; travelCostPaise: number; commuteMinutes: number } {
  const distanceKm = distanceMeters / 1000;
  
  // If under 1.5km, assume walking (zero monetary cost)
  if (distanceKm <= 1.5) {
    const commuteMinutes = Math.round((distanceKm / SYSTEM_CONFIG.TRANSIT_COST.WALKING_SPEED_KMH) * 60);
    return {
      netEarningsPaise: grossWagePaise,
      travelCostPaise: 0,
      commuteMinutes,
    };
  }

  // Public bus transit cost model
  const travelCostPaise = Math.round(
    SYSTEM_CONFIG.TRANSIT_COST.BASE_BUS_FARE_PAISE +
      distanceKm * SYSTEM_CONFIG.TRANSIT_COST.PER_KM_BUS_FARE_PAISE
  );

  const commuteMinutes = Math.round(
    (distanceKm / SYSTEM_CONFIG.TRANSIT_COST.AVERAGE_BUS_SPEED_KMH) * 60 + 10 // +10 min wait buffer
  );

  const netEarningsPaise = Math.max(0, grossWagePaise - travelCostPaise);

  return {
    netEarningsPaise,
    travelCostPaise,
    commuteMinutes,
  };
}
