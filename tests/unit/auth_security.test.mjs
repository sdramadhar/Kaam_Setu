import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';

import {
  SecureOtpProvider,
  SecureSessionManager,
} from '../../packages/provider-adapters/src/index.ts';
import {
  PhoneNumberSchema,
  RequestOtpSchema,
  VerifyOtpSchema,
  WorkerOnboardingSchema,
  CreateWorksiteSchema,
} from '../../packages/validation/src/index.ts';
import {
  UserRole,
  SkillCategory,
  AvailabilityStatus,
} from '../../packages/shared-types/src/index.ts';
import { createApp } from '../../apps/api/src/app.ts';

describe('Kaam Setu — Phase 2 Authentication & Identity Security Suite', () => {
  const otpProvider = new SecureOtpProvider();
  const sessionManager = new SecureSessionManager();

  it('Phone Normalization: Formats Indian mobile numbers to standard 10-digits', () => {
    assert.equal(PhoneNumberSchema.parse('+919845012345'), '9845012345');
    assert.equal(PhoneNumberSchema.parse('09845012345'), '9845012345');
    assert.equal(PhoneNumberSchema.parse('98450-12345'), '9845012345');
    assert.equal(PhoneNumberSchema.parse(' 9845012345 '), '9845012345');

    // Invalid numbers
    assert.throws(() => PhoneNumberSchema.parse('1234567890')); // Starts with 1
    assert.throws(() => PhoneNumberSchema.parse('98450')); // Too short
  });

  it('Secure OTP: Generates challenge with cryptographic salt and expiration', async () => {
    const phone = '9845012999';
    const challenge = await otpProvider.generateAndSendOtp(phone);

    assert.ok(challenge.challengeId.startsWith('otp_'));
    assert.ok(challenge.expiresAt.getTime() > Date.now());
    assert.ok(challenge.resendAvailableAt.getTime() > Date.now());
  });

  it('Secure OTP: Enforces single-use verification (reuse is rejected)', async () => {
    const phone = '9845012888';
    let capturedOtp = '';
    const originalLog = console.log;
    console.log = (...args) => {
      const text = args.map((a) => String(a)).join(' ');
      const match = text.match(/\[OTP CODE\]\s+(\d{6})/);
      if (match) capturedOtp = match[1];
      originalLog(...args);
    };

    let challenge;
    try {
      challenge = await otpProvider.generateAndSendOtp(phone);
    } finally {
      console.log = originalLog;
    }

    assert.match(capturedOtp, /^\d{6}$/);

    // First verification with the generated OTP succeeds
    const check1 = await otpProvider.verifyOtp(challenge.challengeId, phone, capturedOtp);
    assert.equal(check1.success, true);

    // Second verification attempt with the same challenge must be rejected
    const check2 = await otpProvider.verifyOtp(challenge.challengeId, phone, capturedOtp);
    assert.equal(check2.success, false);
  });

  it('Session Management: Creates session with access token and refresh token', async () => {
    const userId = 'usr-test-01';
    const session = await sessionManager.createSession(userId, UserRole.WORKER);

    assert.ok(session.sessionId.startsWith('sess_'));
    assert.ok(session.accessToken.startsWith('kat_'));
    assert.ok(session.refreshToken.startsWith('krt_'));

    // Validate access token
    const validated = await sessionManager.validateAccessToken(session.accessToken);
    assert.equal(validated?.userId, userId);
    assert.equal(validated?.role, UserRole.WORKER);
  });

  it('Session Management: Rotates refresh token upon refresh and prevents reuse', async () => {
    const userId = 'usr-test-02';
    const session = await sessionManager.createSession(userId, UserRole.CONTRACTOR);

    const refreshed = await sessionManager.refreshSession(session.refreshToken);
    assert.ok(refreshed.accessToken);
    assert.ok(refreshed.refreshToken);
    assert.notEqual(refreshed.refreshToken, session.refreshToken);

    // Reuse of the old rotated token must trigger security alert & throw
    await assert.rejects(
      async () => {
        await sessionManager.refreshSession(session.refreshToken);
      },
      {
        message: /Refresh token reuse detected/,
      }
    );
  });

  it('Session Management: Session revocation terminates active access', async () => {
    const userId = 'usr-test-03';
    const session = await sessionManager.createSession(userId, UserRole.WORKER);

    const revoked = await sessionManager.revokeSession(session.sessionId);
    assert.equal(revoked, true);

    // Subsequent refresh attempts must fail
    await assert.rejects(
      async () => {
        await sessionManager.refreshSession(session.refreshToken);
      },
      {
        message: /Session is no longer valid/,
      }
    );
  });

  it('Worker Onboarding Schema: Validates required multi-skill trade profile', () => {
    const validPayload = {
      fullName: 'Shankar Gowda',
      primaryOccupation: SkillCategory.CARPENTER,
      skills: [
        {
          skillCode: SkillCategory.CARPENTER,
          proficiencyLevel: 'EXPERT',
          yearsExperience: 8,
        },
      ],
      experienceYears: 8,
      dailyRateExpectedPaise: 105000, // ₹1,050
      preferredWorkTimings: 'DAY',
      serviceRadiusMeters: 8000,
      emergencyContact: {
        name: 'Manjunath Gowda',
        relationship: 'Brother',
        phone: '9845066778',
      },
      locationConsentGranted: true,
    };

    const parsed = WorkerOnboardingSchema.safeParse(validPayload);
    assert.equal(parsed.success, true);
  });

  it('Worksite Schema: Enforces geofence radius constraints and coordinates', () => {
    const validWorksite = {
      title: 'Commercial Cafe Interior Framing',
      addressLine: 'Plot 714, 100ft Road, Indiranagar',
      city: 'Bengaluru',
      state: 'Karnataka',
      postalCode: '560038',
      location: { latitude: 12.9716, longitude: 77.6412 },
      geofenceRadiusMeters: 75,
      supervisorName: 'Anil Kumar',
      supervisorPhone: '9845033445',
    };

    const parsed = CreateWorksiteSchema.safeParse(validWorksite);
    assert.equal(parsed.success, true);
  });
});
