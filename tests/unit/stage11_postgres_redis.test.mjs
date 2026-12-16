import { describe, it, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import crypto from 'node:crypto';
import { createApp } from '../../apps/api/src/app.ts';
import {
  checkInfrastructureHealth,
  closeDatabaseConnections,
  getPrismaClient,
  isPostgresActive,
  isRedisActive,
} from '../../packages/database/src/index.ts';
import { getRedisClient } from '../../packages/database/src/client.ts';

function requestJson(port, method, urlPath, body, headers = {}) {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : null;
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port,
        path: urlPath,
        method,
        headers: {
          ...(payload ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(payload) } : {}),
          ...headers,
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve({ status: res.statusCode, data: raw ? JSON.parse(raw) : null });
          } catch {
            resolve({ status: res.statusCode, data: raw });
          }
        });
      }
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function startTempServer(app) {
  return new Promise((resolve) => {
    const server = app.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

async function stopTempServer(server) {
  return new Promise((resolve) => server.close(() => resolve()));
}

const createdUserIds = [];
const createdJobIds = [];
const createdBookingIds = [];
const createdAgreementIds = [];
const createdAssignmentIds = [];
const createdWorksiteIds = [];
const testPhones = ['9000088101', '9000088102', '9000088103'];

describe('Kaam Setu — Stage 11 PostgreSQL + PostGIS + Redis Integration', () => {
  after(async () => {
    try {
      const prisma = getPrismaClient();
      if (prisma) {
        if (createdAssignmentIds.length > 0) {
          await prisma.locationTelemetry.deleteMany({
            where: { session: { assignmentId: { in: createdAssignmentIds } } },
          }).catch(() => {});
          await prisma.trackingSession.deleteMany({
            where: { assignmentId: { in: createdAssignmentIds } },
          }).catch(() => {});
          await prisma.journey.deleteMany({
            where: { assignmentId: { in: createdAssignmentIds } },
          }).catch(() => {});
        }
        if (createdAgreementIds.length > 0) {
          await prisma.workAgreement.deleteMany({ where: { id: { in: createdAgreementIds } } }).catch(() => {});
        }
        if (createdBookingIds.length > 0) {
          await prisma.booking.deleteMany({ where: { id: { in: createdBookingIds } } }).catch(() => {});
        }
        if (createdAssignmentIds.length > 0) {
          await prisma.assignment.deleteMany({ where: { id: { in: createdAssignmentIds } } }).catch(() => {});
        }
        if (createdJobIds.length > 0) {
          await prisma.jobActivityLog.deleteMany({ where: { jobId: { in: createdJobIds } } }).catch(() => {});
          await prisma.job.deleteMany({ where: { id: { in: createdJobIds } } }).catch(() => {});
        }
        if (createdWorksiteIds.length > 0) {
          await prisma.worksite.deleteMany({ where: { id: { in: createdWorksiteIds } } }).catch(() => {});
        }
        if (createdUserIds.length > 0) {
          await prisma.auditLog.deleteMany({
            where: { OR: [{ userId: { in: createdUserIds } }, { entityId: { in: createdUserIds } }] },
          }).catch(() => {});
          await prisma.attendanceSession.deleteMany({ where: { workerId: { in: createdUserIds } } }).catch(() => {});
          await prisma.notification.deleteMany({ where: { recipientId: { in: createdUserIds } } }).catch(() => {});
          await prisma.userConsent.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
          await prisma.employerProfile.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
          await prisma.workerProfile.deleteMany({ where: { userId: { in: createdUserIds } } }).catch(() => {});
          await prisma.user.deleteMany({ where: { id: { in: createdUserIds } } }).catch(() => {});
        }
      }
      const redis = getRedisClient();
      if (redis) {
        for (const p of testPhones) {
          await redis.del(`kaamsetu:otp:hist:${p}`, `kaamsetu:otp:lockout:${p}`, `kaamsetu:otp:active:${p}`);
        }
      }
    } finally {
      await closeDatabaseConnections();
    }
  });

  it('Infrastructure Health: PostgreSQL + PostGIS (110 tables) and Redis are active and connected', async () => {
    assert.equal(isPostgresActive(), true, 'DATABASE_URL should be active for Stage 11 suite');
    assert.equal(isRedisActive(), true, 'REDIS_URL should be active for Stage 11 suite');

    const health = await checkInfrastructureHealth();
    assert.equal(health.postgres.connected, true);
    assert.equal(health.postgres.status, 'OPERATIONAL_POSTGRES_POSTGIS');
    assert.ok(health.postgres.tableCount >= 110);
    assert.ok(String(health.postgres.postgisVersion || '').includes('3.7'));
    assert.equal(health.redis.connected, true);
    assert.equal(health.redis.status, 'OPERATIONAL_REDIS');
  });

  it('End-to-End Persistence across Restart: Registration -> Profile -> PostGIS Spatial Discovery -> FOR UPDATE Booking -> Redis Session Restart Survival -> RBAC', async () => {
    // Capture sandbox OTP from console during registration
    const capturedOtps = [];
    const origLog = console.log;
    console.log = (...args) => {
      const msg = args.join(' ');
      const match = msg.match(/\[OTP CODE\]\s+(\d{6})/);
      if (match) capturedOtps.push(match[1]);
      origLog(...args);
    };

    const app1 = createApp();
    const srv1 = await startTempServer(app1);

    try {
      const redis = getRedisClient();
      for (const p of testPhones) {
        await redis?.del(`kaamsetu:otp:hist:${p}`, `kaamsetu:otp:lockout:${p}`, `kaamsetu:otp:active:${p}`);
      }

      // 1. Verify Health endpoint
      const healthRes = await requestJson(srv1.port, 'GET', '/api/v1/health');
      assert.equal(healthRes.status, 200);
      assert.equal(healthRes.data.infrastructure.postgres, 'OPERATIONAL_POSTGRES_POSTGIS');
      assert.equal(healthRes.data.infrastructure.redis, 'OPERATIONAL_REDIS');

      // 2. Register isolated employer contractor via OTP -> PostgreSQL + Redis
      const empOtpReq = await requestJson(srv1.port, 'POST', '/api/v1/auth/otp/request', {
        phoneNumber: testPhones[0],
        purpose: 'REGISTER',
      });
      assert.equal(empOtpReq.status, 200);
      const empOtp = capturedOtps.pop();
      assert.ok(empOtp && empOtp.length === 6);

      const empVerify = await requestJson(srv1.port, 'POST', '/api/v1/auth/otp/verify', {
        challengeId: empOtpReq.data.challengeId,
        phoneNumber: testPhones[0],
        otpCode: empOtp,
        purpose: 'REGISTER',
        role: 'CONTRACTOR',
        employerType: 'CONTRACTOR',
        fullName: 'Stage11 Test Contractor',
      });
      assert.equal(empVerify.status, 200);
      assert.ok(empVerify.data.tokens.accessToken.startsWith('kat_'));
      const empToken = empVerify.data.tokens.accessToken;
      createdUserIds.push(empVerify.data.user.id);

      // 3. Register isolated carpenter worker via OTP -> PostgreSQL + Redis
      const wrkOtpReq = await requestJson(srv1.port, 'POST', '/api/v1/auth/otp/request', {
        phoneNumber: testPhones[1],
        purpose: 'REGISTER',
      });
      assert.equal(wrkOtpReq.status, 200);
      const wrkOtp = capturedOtps.pop();
      assert.ok(wrkOtp && wrkOtp.length === 6);

      const wrkVerify = await requestJson(srv1.port, 'POST', '/api/v1/auth/otp/verify', {
        challengeId: wrkOtpReq.data.challengeId,
        phoneNumber: testPhones[1],
        otpCode: wrkOtp,
        purpose: 'REGISTER',
        role: 'WORKER',
        primarySkill: 'CARPENTRY',
        fullName: 'Stage11 Test Carpenter',
      });
      assert.equal(wrkVerify.status, 200);
      const wrkToken = wrkVerify.data.tokens.accessToken;
      const wrkUserId = wrkVerify.data.user.id;
      createdUserIds.push(wrkUserId);

      // 4. Update worker profile with consented Indiranagar Bengaluru GPS coordinates -> triggers PostGIS geography column
      const wpUpdate = await requestJson(
        srv1.port,
        'PUT',
        '/api/v1/workers/me/profile',
        {
          headline: 'Master Timber & Door Carpenter',
          primaryOccupation: 'CARPENTER',
          skills: ['CARPENTER'],
          experienceYears: 5,
          dailyRateExpectedPaise: 90000,
          serviceRadiusMeters: 15000,
          currentLocation: { latitude: 12.9784, longitude: 77.6408 },
          locationConsentGranted: true,
        },
        { Authorization: `Bearer ${wrkToken}` }
      );
      assert.equal(wpUpdate.status, 200);

      // 5. PostGIS spatial worker discovery + 300m-500m privacy jitter verification
      const discoverRes = await requestJson(
        srv1.port,
        'GET',
        '/api/v1/workers/discover?trade=CARPENTER&latitude=12.9716&longitude=77.6412&radiusMeters=10000'
      );
      assert.equal(discoverRes.status, 200);
      const foundWorker = discoverRes.data.workers.find((w) => w.userId === wrkUserId);
      assert.ok(foundWorker, 'PostGIS spatial query should find worker within 10km');
      assert.ok(foundWorker.approximateLocation);
      assert.ok(
        foundWorker.approximateLocation.privacyJitterMeters >= 300 &&
          foundWorker.approximateLocation.privacyJitterMeters <= 500
      );
      assert.notEqual(foundWorker.approximateLocation.latitude, 12.9784);

      // 6. Employer posts job -> PostGIS nearby job search -> FOR UPDATE transactional booking -> Worker accepts
      const jobRes = await requestJson(
        srv1.port,
        'POST',
        '/api/v1/jobs',
        {
          title: 'Stage11 Teak Wood Door Fitting',
          description: 'Install and align 4 wooden frame doors with mortise locks.',
          trade: 'CARPENTER',
          requiredSkills: ['CARPENTER'],
          employmentType: 'DAILY_WAGE',
          urgency: 'NORMAL',
          wageType: 'DAILY',
          wageOfferedPaise: 95000,
          headcountRequired: 1,
          startDate: '2026-12-20',
          startTime: '09:00',
          estimatedDurationHours: 8,
          worksiteAddress: 'HAL 2nd Stage, Indiranagar, Bengaluru',
          worksiteLocation: { latitude: 12.972, longitude: 77.641 },
        },
        { Authorization: `Bearer ${empToken}` }
      );
      assert.equal(jobRes.status, 201);
      createdJobIds.push(jobRes.data.id);
      if (jobRes.data.worksiteId) createdWorksiteIds.push(jobRes.data.worksiteId);

      const nearbyJobs = await requestJson(
        srv1.port,
        'GET',
        '/api/v1/jobs/nearby?latitude=12.9716&longitude=77.6412&radiusMeters=5000&trade=CARPENTER'
      );
      assert.equal(nearbyJobs.status, 200);
      assert.ok(nearbyJobs.data.jobs.some((j) => j.id === jobRes.data.id));

      const idempKey = `st11-${crypto.randomUUID()}`;
      const bookingRes = await requestJson(
        srv1.port,
        'POST',
        '/api/v1/bookings',
        {
          jobId: jobRes.data.id,
          workerId: wrkUserId,
          agreedWagePaise: 95000,
          slotStartTime: '2026-12-20T09:00:00.000Z',
          slotEndTime: '2026-12-20T17:00:00.000Z',
          idempotencyKey: idempKey,
        },
        { Authorization: `Bearer ${empToken}` }
      );
      assert.equal(bookingRes.status, 201);
      createdBookingIds.push(bookingRes.data.id);

      // Idempotent replay test
      const replayRes = await requestJson(
        srv1.port,
        'POST',
        '/api/v1/bookings',
        {
          jobId: jobRes.data.id,
          workerId: wrkUserId,
          agreedWagePaise: 95000,
          slotStartTime: '2026-12-20T09:00:00.000Z',
          slotEndTime: '2026-12-20T17:00:00.000Z',
          idempotencyKey: idempKey,
        },
        { Authorization: `Bearer ${empToken}` }
      );
      assert.equal(replayRes.status, 200);
      assert.equal(replayRes.data.idempotentReplay, true);

      // Worker accepts booking -> creates WorkAgreement, Assignment & increments headcountFilled to 1
      const acceptRes = await requestJson(
        srv1.port,
        'POST',
        `/api/v1/bookings/${bookingRes.data.id}/accept`,
        {},
        { Authorization: `Bearer ${wrkToken}` }
      );
      assert.equal(acceptRes.status, 200);
      assert.equal(acceptRes.data.booking.status, 'CONFIRMED');
      const assignmentId = acceptRes.data.booking.assignmentId;
      assert.ok(assignmentId, 'Booking confirmation should create an Assignment ID');
      createdAssignmentIds.push(assignmentId);
      if (acceptRes.data.agreement?.id) createdAgreementIds.push(acceptRes.data.agreement.id);

      // Attendance Check-In without spoofed workerId works cleanly (no 403)
      const checkInRes = await requestJson(
        srv1.port,
        'POST',
        '/api/v1/attendance/check-in',
        { assignmentId, latitude: 12.972, longitude: 77.641 },
        { Authorization: `Bearer ${wrkToken}` }
      );
      assert.equal(checkInRes.status, 201);

      // Register unrelated 3rd user to test IDOR protection across bookings, agreements, and live tracking
      const intruderOtpReq = await requestJson(srv1.port, 'POST', '/api/v1/auth/otp/request', {
        phoneNumber: testPhones[2],
        purpose: 'REGISTER',
      });
      assert.equal(intruderOtpReq.status, 200);
      const intruderOtp = capturedOtps.pop();
      const intruderVerify = await requestJson(srv1.port, 'POST', '/api/v1/auth/otp/verify', {
        challengeId: intruderOtpReq.data.challengeId,
        phoneNumber: testPhones[2],
        otpCode: intruderOtp,
        purpose: 'REGISTER',
        role: 'EMPLOYER',
        employerType: 'INDIVIDUAL',
        fullName: 'Stage11 Intruder User',
      });
      assert.equal(intruderVerify.status, 200);
      const intruderToken = intruderVerify.data.tokens.accessToken;
      createdUserIds.push(intruderVerify.data.user.id);

      // IDOR checks -> must return 403
      const idorBooking = await requestJson(srv1.port, 'GET', `/api/v1/bookings/${bookingRes.data.id}`, null, {
        Authorization: `Bearer ${intruderToken}`,
      });
      assert.equal(idorBooking.status, 403);
      if (acceptRes.data.agreement?.id) {
        const idorAgr = await requestJson(srv1.port, 'GET', `/api/v1/agreements/${acceptRes.data.agreement.id}`, null, {
          Authorization: `Bearer ${intruderToken}`,
        });
        assert.equal(idorAgr.status, 403);
      }
      const idorTracking = await requestJson(srv1.port, 'GET', `/api/v1/assignments/${assignmentId}/tracking/location`, null, {
        Authorization: `Bearer ${intruderToken}`,
      });
      assert.equal(idorTracking.status, 403);

      // Live GPS Consent Tracking lifecycle -> Start -> Telemetry -> Employer Read -> Stop/Revoke
      const trkStart = await requestJson(
        srv1.port,
        'POST',
        `/api/v1/assignments/${assignmentId}/tracking/start`,
        { consentGranted: true, travelMode: 'TWO_WHEELER' },
        { Authorization: `Bearer ${wrkToken}` }
      );
      assert.equal(trkStart.status, 201);
      const telemetryRes = await requestJson(
        srv1.port,
        'POST',
        `/api/v1/tracking/${assignmentId}/telemetry`,
        { latitude: 12.975, longitude: 77.64, accuracyMeters: 12, recordedAt: new Date().toISOString() },
        { Authorization: `Bearer ${wrkToken}` }
      );
      assert.equal(telemetryRes.status, 200);
      const empReadTracking = await requestJson(
        srv1.port,
        'GET',
        `/api/v1/assignments/${assignmentId}/tracking/location`,
        null,
        { Authorization: `Bearer ${empToken}` }
      );
      assert.equal(empReadTracking.status, 200);
      assert.equal(empReadTracking.data.active, true);
      assert.equal(empReadTracking.data.location.latitude, 12.975);

      const trkStop = await requestJson(
        srv1.port,
        'POST',
        `/api/v1/assignments/${assignmentId}/tracking/stop`,
        {},
        { Authorization: `Bearer ${wrkToken}` }
      );
      assert.equal(trkStop.status, 200);
      const afterStop = await requestJson(
        srv1.port,
        'GET',
        `/api/v1/assignments/${assignmentId}/tracking/location`,
        null,
        { Authorization: `Bearer ${empToken}` }
      );
      assert.equal(afterStop.status, 200);
      assert.equal(afterStop.data.active, false);
      assert.equal(afterStop.data.location, null);

      // Employer submits review -> public worker profile reflects review
      const revSubmit = await requestJson(
        srv1.port,
        'POST',
        `/api/v1/workers/${wrkUserId}/reviews`,
        { bookingId: bookingRes.data.id, rating: 5, comment: 'Punctual and clean woodwork.' },
        { Authorization: `Bearer ${empToken}` }
      );
      assert.equal(revSubmit.status, 201);
      const pubWorkerRes = await requestJson(srv1.port, 'GET', `/api/v1/workers/${wrkUserId}`);
      assert.equal(pubWorkerRes.status, 200);
      assert.equal(pubWorkerRes.data.worker.totalReviewsCount, 1);
      assert.equal(pubWorkerRes.data.worker.averageRating, 5);

      // RBAC checks: Ordinary worker cannot access admin or founder routes
      const rbacChecks = await Promise.all([
        requestJson(srv1.port, 'GET', '/api/v1/admin/metrics/overview', null, { Authorization: `Bearer ${wrkToken}` }),
        requestJson(srv1.port, 'GET', '/api/v1/admin/alerts', null, { Authorization: `Bearer ${wrkToken}` }),
        requestJson(srv1.port, 'GET', '/api/v1/admin/feature-flags', null, { Authorization: `Bearer ${wrkToken}` }),
        requestJson(srv1.port, 'GET', '/api/v1/founder/intelligence', null, { Authorization: `Bearer ${wrkToken}` }),
        requestJson(srv1.port, 'GET', '/api/v1/admin/jobs', null, { Authorization: `Bearer ${wrkToken}` }),
      ]);
      for (const r of rbacChecks) {
        assert.equal(r.status, 403);
      }

      // 7. SIMULATE SERVER RESTART: Destroy srv1, instantiate brand-new app2, verify Postgres + Redis session survival!
      await stopTempServer(srv1.server);
      const app2 = createApp();
      const srv2 = await startTempServer(app2);
      try {
        const meAfterRestart = await requestJson(srv2.port, 'GET', '/api/v1/auth/me', null, {
          Authorization: `Bearer ${wrkToken}`,
        });
        assert.equal(meAfterRestart.status, 200);
        assert.equal(meAfterRestart.data.user.id, wrkUserId);
        assert.equal(meAfterRestart.data.workerProfile.primaryOccupation, 'CARPENTER');

        const bookingsAfterRestart = await requestJson(srv2.port, 'GET', '/api/v1/bookings/me', null, {
          Authorization: `Bearer ${empToken}`,
        });
        assert.equal(bookingsAfterRestart.status, 200);
        assert.ok(bookingsAfterRestart.data.some((b) => b.id === bookingRes.data.id && b.status === 'CONFIRMED'));
      } finally {
        await stopTempServer(srv2.server);
      }
    } finally {
      console.log = origLog;
      await stopTempServer(srv1.server).catch(() => {});
    }
  });
});
