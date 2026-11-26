import type { GeoPoint } from '../../shared-types/src/index.ts';
import { PaymentStatus } from '../../shared-types/src/index.ts';
import { SYSTEM_CONFIG } from '../../config/src/index.ts';

/**
 * Sandbox SMS / OTP Adapter
 */
export class SandboxSmsAdapter {
  private static otpStore = new Map<string, { code: string; expiresAt: number }>();

  static async sendOtp(phoneNumber: string): Promise<{ success: boolean; message: string }> {
    const isDev = process.env.NODE_ENV !== 'production';
    const code = isDev ? '777888' : Math.floor(100000 + Math.random() * 900000).toString();
    const expiresAt = Date.now() + 3 * 60 * 1000; // 3 minutes TTL

    this.otpStore.set(phoneNumber, { code, expiresAt });

    return {
      success: true,
      message: `OTP sent to ${phoneNumber}. (Sandbox Code: ${code})`,
    };
  }

  static verifyOtp(phoneNumber: string, code: string): boolean {
    // Development sandbox standard bypass
    if (process.env.NODE_ENV !== 'production' && code === '777888') {
      return true;
    }

    const record = this.otpStore.get(phoneNumber);
    if (!record) return false;

    if (Date.now() > record.expiresAt) {
      this.otpStore.delete(phoneNumber);
      return false;
    }

    const isValid = record.code === code;
    if (isValid) {
      this.otpStore.delete(phoneNumber);
    }
    return isValid;
  }
}

/**
 * Sandbox Geospatial Routing & Multi-Modal ETA Adapter
 */
export class SandboxRoutingAdapter {
  /**
   * Great circle distance via Haversine formula in meters
   */
  static calculateHaversineDistanceMeters(p1: GeoPoint, p2: GeoPoint): number {
    const R = 6371e3; // Earth radius in meters
    const phi1 = (p1.latitude * Math.PI) / 180;
    const phi2 = (p2.latitude * Math.PI) / 180;
    const deltaPhi = ((p2.latitude - p1.latitude) * Math.PI) / 180;
    const deltaLambda = ((p2.longitude - p1.longitude) * Math.PI) / 180;

    const a =
      Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
      Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return Math.round(R * c);
  }

  /**
   * Generates route telemetry, polyline coordinates, and estimated arrival duration
   */
  static getRouteSummary(
    origin: GeoPoint,
    destination: GeoPoint,
    mode: 'WALKING' | 'TRANSIT' | 'MOTORCYCLE' = 'TRANSIT'
  ): {
    distanceMeters: number;
    durationMinutes: number;
    polyline: [number, number][];
  } {
    const distanceMeters = this.calculateHaversineDistanceMeters(origin, destination);
    const distanceKm = distanceMeters / 1000;

    let speedKmh = 18; // Default transit speed
    if (mode === 'WALKING') speedKmh = 4.5;
    if (mode === 'MOTORCYCLE') speedKmh = 28;

    const durationMinutes = Math.max(
      1,
      Math.round((distanceKm / speedKmh) * 60) + (mode === 'TRANSIT' ? 8 : 0)
    );

    // Generate a 5-point interpolated straight-path polyline for map display
    const polyline: [number, number][] = [];
    const steps = 6;
    for (let i = 0; i <= steps; i++) {
      const frac = i / steps;
      polyline.push([
        origin.latitude + (destination.latitude - origin.latitude) * frac,
        origin.longitude + (destination.longitude - origin.longitude) * frac,
      ]);
    }

    return {
      distanceMeters,
      durationMinutes,
      polyline,
    };
  }

  /**
   * Geofence arrival check
   */
  static isInsideGeofence(
    workerLocation: GeoPoint,
    worksiteLocation: GeoPoint,
    radiusMeters: number = SYSTEM_CONFIG.GEOFENCE_RADIUS_METERS_DEFAULT
  ): { isInside: boolean; distanceToCenterMeters: number } {
    const distance = this.calculateHaversineDistanceMeters(workerLocation, worksiteLocation);
    return {
      isInside: distance <= radiusMeters,
      distanceToCenterMeters: distance,
    };
  }
}

/**
 * Sandbox UPI Payment Adapter
 */
export class SandboxPaymentAdapter {
  static createPaymentOrder(
    assignmentId: string,
    amountPaise: number,
    idempotencyKey: string
  ): {
    orderId: string;
    amountPaise: number;
    currency: string;
    upiIntentUrl: string;
    status: PaymentStatus;
  } {
    const orderId = `order_sbx_${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const upiIntentUrl = `upi://pay?pa=shramsetu.escrow@icici&pn=ShramSetu+Escrow&am=${(
      amountPaise / 100
    ).toFixed(2)}&cu=INR&tr=${orderId}`;

    return {
      orderId,
      amountPaise,
      currency: 'INR',
      upiIntentUrl,
      status: PaymentStatus.AUTHORIZED,
    };
  }
}
