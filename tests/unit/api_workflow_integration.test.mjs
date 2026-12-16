import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { createApp } from '../../apps/api/src/app.ts';
import { SecureOtpProvider, SecureSessionManager } from '../../packages/provider-adapters/src/index.ts';

describe('Kaam Setu — Real End-to-End API Integration & Marketplace Workflow Suite', () => {
  let server;
  let port;
  let baseUrl;
  let authWorkerToken;
  let authEmployerToken;

  before(async () => {
    const app = createApp();
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve(null);
      });
    });

    // Create worker session for seed worker usr-ramesh-01
    const sessionManager = new SecureSessionManager();
    const workerSession = await sessionManager.createSession('usr-ramesh-01', 'WORKER');
    authWorkerToken = workerSession.accessToken;

    // Create employer session for seed employer emp-vikram-01
    const employerSession = await sessionManager.createSession('emp-vikram-01', 'INDIVIDUAL_EMPLOYER');
    authEmployerToken = employerSession.accessToken;
  });

  after(async () => {
    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
  });

  test('API-INT-001: Public Health & Discovery Endpoints return valid schema', async () => {
    const res = await fetch(`${baseUrl}/api/v1/health`);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.status, 'UP');
    assert.equal(data.service, 'kaam-setu-core-api');

    const jobsRes = await fetch(`${baseUrl}/api/v1/jobs`);
    assert.equal(jobsRes.status, 200);
    const jobsData = await jobsRes.json();
    assert.ok(Array.isArray(jobsData.jobs));
    assert.ok(jobsData.jobs.length >= 1);
  });

  test('API-INT-002: Authentication Reality - OTP request, verification, and token exchange', async () => {
    const capturedOtps = [];
    const origLog = console.log;
    console.log = (...args) => {
      const m = args.join(' ').match(/\[OTP CODE\]\s+(\d{6})/);
      if (m) capturedOtps.push(m[1]);
      origLog(...args);
    };

    try {
      // Request dynamic OTP
      const reqRes = await fetch(`${baseUrl}/api/v1/auth/otp/request`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phoneNumber: '9845012345' }),
      });
      assert.equal(reqRes.status, 200);
      const reqData = await reqRes.json();
      assert.ok(reqData.challengeId);
      assert.equal(reqData.success, true);

      const dynamicOtp = capturedOtps.pop();
      assert.ok(dynamicOtp && dynamicOtp.length === 6);

      // Verify OTP using dynamically generated 6-digit sandbox OTP (Zero Demo Bypass)
      const verRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          challengeId: reqData.challengeId,
          phoneNumber: '9845012345',
          otpCode: dynamicOtp,
        }),
      });
      assert.equal(verRes.status, 200);
      const verData = await verRes.json();
      assert.ok(verData.tokens.accessToken);
      assert.ok(verData.tokens.refreshToken);
    } finally {
      console.log = origLog;
    }
  });

  test('API-INT-003: Core Marketplace Workflow - Post Job -> Apply -> Offer -> Concurrency-Safe Booking', async () => {
    // 1. Employer creates a job
    const newJobPayload = {
      title: 'Boundary Wall Brick Mason Specialist',
      description: 'Require senior mason for 1500 sq.ft compound wall construction with pointing.',
      trade: 'MASON',
      employmentType: 'DAILY_WAGE',
      urgency: 'URGENT',
      wageType: 'DAILY',
      wageOfferedPaise: 95000, // ₹950/day
      headcountRequired: 1,
      startDate: '2026-12-05',
      endDate: '2026-12-10',
      startTime: '08:30',
      estimatedDurationHours: 8,
      worksiteLocation: { latitude: 12.9863, longitude: 77.7381 },
      worksiteAddress: 'Plot 42, EPIP Zone, Whitefield, Bengaluru',
      landmark: 'Near Whitefield Gate',
      toolsProvided: true,
      foodProvided: true,
      transportProvided: false,
    };

    const createJobRes = await fetch(`${baseUrl}/api/v1/jobs`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authEmployerToken}`,
      },
      body: JSON.stringify(newJobPayload),
    });
    assert.equal(createJobRes.status, 201);
    const createdJob = await createJobRes.json();
    assert.ok(createdJob.id);
    assert.equal(createdJob.title, 'Boundary Wall Brick Mason Specialist');
    assert.equal(createdJob.headcountRequired, 1);

    // 2. Worker discovers job details
    const getJobRes = await fetch(`${baseUrl}/api/v1/jobs/${createdJob.id}`);
    assert.equal(getJobRes.status, 200);
    const fetchedJob = await getJobRes.json();
    assert.equal(fetchedJob.id, createdJob.id);

    // 3. Worker applies to job
    const applyRes = await fetch(`${baseUrl}/api/v1/jobs/${createdJob.id}/applications`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authWorkerToken}`,
      },
      body: JSON.stringify({
        expectedWagePaise: 95000,
        workerNote: 'Ready with trowel, spirit level, and plumb bob.',
      }),
    });
    assert.equal(applyRes.status, 201);
    const applied = await applyRes.json();
    assert.ok(applied.id);
    assert.equal(applied.jobId, createdJob.id);

    // 4. Employer creates formal job offer
    const offerRes = await fetch(`${baseUrl}/api/v1/offers`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authEmployerToken}`,
      },
      body: JSON.stringify({
        jobId: createdJob.id,
        workerId: 'usr-ramesh-01',
        offeredWagePaise: 95000,
        note: 'Offer accepted as requested. Please arrive at 8:30 AM.',
        expiresInMinutes: 120,
      }),
    });
    assert.equal(offerRes.status, 201);
    const offerData = await offerRes.json();
    assert.ok(offerData.id);

    // 5. Worker accepts offer (creates booking & agreement)
    const acceptRes = await fetch(`${baseUrl}/api/v1/offers/${offerData.id}/accept`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authWorkerToken}`,
      },
      body: JSON.stringify({}),
    });
    assert.equal(acceptRes.status, 200);
    const acceptData = await acceptRes.json();
    assert.ok(acceptData.booking);
    assert.equal(acceptData.booking.status, 'CONFIRMED');

    // 6. Concurrency Safety: Attempting duplicate booking on filled job must be rejected
    const duplicateBookingRes = await fetch(`${baseUrl}/api/v1/bookings`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authEmployerToken}`,
      },
      body: JSON.stringify({
        jobId: createdJob.id,
        workerId: 'usr-different-worker-99',
        slotStartTime: '2026-12-05T08:30:00.000Z',
        slotEndTime: '2026-12-05T16:30:00.000Z',
        agreedWagePaise: 95000,
        idempotencyKey: `idemp_test_${Date.now()}`,
      }),
    });
    // Should be rejected with 409 Conflict or 400 Bad Request because headcountRequired = 1 and headcountFilled = 1
    assert.ok(duplicateBookingRes.status === 409 || duplicateBookingRes.status === 400);
    const dupErr = await duplicateBookingRes.json();
    assert.ok(dupErr.error.includes('capacity') || dupErr.error.includes('filled'));
  });

  test('API-INT-004: Role & Tenant Access Control - Worker cannot perform supervisor actions', async () => {
    // Worker attempts to approve attendance correction -> must receive 403 Forbidden
    const unauthRes = await fetch(`${baseUrl}/api/v1/attendance/corrections/corr_01/review`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${authWorkerToken}`,
      },
      body: JSON.stringify({
        approved: true,
        reviewerNotes: 'Attempted self-approval',
      }),
    });
    assert.equal(unauthRes.status, 403);
  });
});
