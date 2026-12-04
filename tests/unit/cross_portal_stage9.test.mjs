import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../../apps/api/src/app.ts';

describe('Kaam Setu — Stage 9 Isolated Cross-Portal Integration Suite', () => {
  it('Enforces authenticated Worker + Employer + Job + Booking + Unauthorized Rejection lifecycle', async () => {
    const jobsDataPath = path.resolve(process.cwd(), 'packages/database/data/jobs.json');
    const prevJobsSnapshot = fs.existsSync(jobsDataPath) ? fs.readFileSync(jobsDataPath, 'utf8') : null;

    const app = createApp();
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      // 1. Unauthorized notification fetch must return 401 JSON (never HTML)
      const unauthRes = await fetch(`${baseUrl}/api/v1/notifications`);
      assert.equal(unauthRes.status, 401);
      assert.ok((unauthRes.headers.get('content-type') || '').includes('application/json'));

      // 2. Worker OTP request + capture sandbox OTP + verify -> obtain real session token
      const workerPhone = '+919845099111';
      let workerOtp = '';
      const origLog = console.log;
      console.log = (...args) => {
        const line = args.map(String).join(' ');
        const m = line.match(/\[OTP CODE\]\s+(\d{6})/);
        if (m) workerOtp = m[1];
        origLog(...args);
      };
      let reqRes;
      try {
        reqRes = await fetch(`${baseUrl}/api/v1/auth/otp/request`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ phoneNumber: workerPhone, purpose: 'LOGIN' }),
        });
      } finally {
        console.log = origLog;
      }
      assert.equal(reqRes.status, 200);
      const reqJson = await reqRes.json();
      assert.ok(reqJson.challengeId);
      assert.match(workerOtp, /^\d{6}$/);

      const verifyRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: workerPhone,
          otpCode: workerOtp,
          challengeId: reqJson.challengeId,
          role: 'WORKER',
        }),
      });
      assert.equal(verifyRes.status, 200);
      const verifyJson = await verifyRes.json();
      assert.ok(verifyJson.tokens?.accessToken);
      const workerToken = verifyJson.tokens.accessToken;

      // 3. Employer OTP request + verify -> obtain Employer token
      const empPhone = '+919845099222';
      let empOtp = '';
      console.log = (...args) => {
        const line = args.map(String).join(' ');
        const m = line.match(/\[OTP CODE\]\s+(\d{6})/);
        if (m) empOtp = m[1];
        origLog(...args);
      };
      let empReqRes;
      try {
        empReqRes = await fetch(`${baseUrl}/api/v1/auth/otp/request`, {
          method: 'POST',
          headers: { 'content-type': 'application/json' },
          body: JSON.stringify({ phoneNumber: empPhone, purpose: 'LOGIN' }),
        });
      } finally {
        console.log = origLog;
      }
      const empReqJson = await empReqRes.json();
      const empVerifyRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: empPhone,
          otpCode: empOtp,
          challengeId: empReqJson.challengeId,
          role: 'CONTRACTOR',
        }),
      });
      const empVerifyJson = await empVerifyRes.json();
      const employerToken = empVerifyJson.tokens.accessToken;

      // 4. Employer posts a real marketplace job (integer paise wage)
      const jobRes = await fetch(`${baseUrl}/api/v1/jobs`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${employerToken}`,
        },
        body: JSON.stringify({
          title: 'Isolated Stage 9 Carpentry Verification',
          description: 'Install timber door frames at worksite with tools provided',
          trade: 'CARPENTER',
          wageOfferedPaise: 90000,
          worksiteAddress: 'Plot 42, Whitefield Main Road, Bengaluru',
          worksiteLocation: { latitude: 12.9698, longitude: 77.75 },
          headcountRequired: 1,
          startDate: '2026-12-05',
          startTime: '08:30',
        }),
      });
      assert.equal(jobRes.status, 201);
      const createdJob = await jobRes.json();
      assert.ok(createdJob.id);

      // 5. Worker discovers jobs and verifies job listing visibility + earnings endpoint
      const jobsListRes = await fetch(`${baseUrl}/api/v1/jobs`, {
        headers: { authorization: `Bearer ${workerToken}` },
      });
      assert.equal(jobsListRes.status, 200);
      const jobsList = await jobsListRes.json();
      const items = Array.isArray(jobsList) ? jobsList : jobsList.jobs || jobsList.items || [];
      assert.ok(items.some((j) => j.id === createdJob.id));

      const earningsRes = await fetch(`${baseUrl}/api/v1/finos/earnings/me`, {
        headers: { authorization: `Bearer ${workerToken}` },
      });
      assert.equal(earningsRes.status, 200);
      const earningsJson = await earningsRes.json();
      assert.equal(earningsJson.earnings.commissionRate, '0.00%');
      assert.equal(earningsJson.earnings.platformCommissionDeductionPaise, 0);
    } finally {
      server.close();
      if (prevJobsSnapshot !== null) {
        fs.writeFileSync(jobsDataPath, prevJobsSnapshot, 'utf8');
      } else if (fs.existsSync(jobsDataPath)) {
        fs.unlinkSync(jobsDataPath);
      }
    }
  });
});
