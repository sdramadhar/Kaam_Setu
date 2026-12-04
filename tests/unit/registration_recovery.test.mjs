import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { createApp } from '../../apps/api/src/app.ts';
import {
  extractApiErrorMessage,
  extractApiErrorDetails,
  normalizeIndianMobileInput,
} from '../../apps/web/src/lib/api-client.ts';
import { SecureOtpProvider } from '../../packages/provider-adapters/src/index.ts';

const DATA_DIR = path.resolve(process.cwd(), 'packages/database/data');

function snapshotDataFiles(names) {
  const snaps = new Map();
  for (const name of names) {
    const filePath = path.join(DATA_DIR, name);
    snaps.set(filePath, fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null);
  }
  return snaps;
}

function restoreDataFiles(snaps) {
  for (const [filePath, content] of snaps.entries()) {
    if (content === null) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } else {
      fs.writeFileSync(filePath, content, 'utf8');
    }
  }
}

async function requestSandboxOtp(baseUrl, phoneNumber, purpose = 'REGISTER') {
  let capturedOtp = '';
  const origLog = console.log;
  console.log = (...args) => {
    const line = args.map(String).join(' ');
    const match = line.match(/\[OTP CODE\]\s+(\d{6})/);
    if (match) capturedOtp = match[1];
    origLog(...args);
  };
  let res;
  try {
    res = await fetch(`${baseUrl}/api/v1/auth/otp/request`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phoneNumber, purpose }),
    });
  } finally {
    console.log = origLog;
  }
  const json = await res.json();
  return { status: res.status, json, capturedOtp };
}

describe('Kaam Setu — Registration Recovery & Centralized Error Normalization Suite', () => {
  it('Error normalizer eliminates [object Object] across Zod, array, status, HTML, and nested payloads', () => {
    // Nested Zod .format() object previously rendered as "[object Object]"
    const zodFormatPayload = {
      error: {
        _errors: [],
        purpose: { _errors: ["Invalid enum value. Expected 'LOGIN' | 'REGISTER', received 'CUSTOMER_REGISTRATION'"] },
      },
    };
    const res1 = extractApiErrorDetails(zodFormatPayload, 400);
    assert.ok(!res1.message.includes('[object Object]'));
    assert.match(res1.message, /purpose:/i);
    assert.ok(res1.fieldErrors.purpose);

    // Array validation payload
    const arrMsg = extractApiErrorMessage({ errors: [{ field: 'phoneNumber', message: 'Invalid phone' }] }, 422);
    assert.equal(arrMsg, 'phoneNumber: Invalid phone');

    // Bare [object Object] / HTML / HTTP status fallbacks
    assert.ok(!extractApiErrorMessage('[object Object]', 400).includes('[object Object]'));
    assert.ok(!extractApiErrorMessage('<html><body>502 Bad Gateway</body></html>', 502).includes('<html'));
    for (const status of [400, 401, 403, 404, 409, 422, 429, 500]) {
      const fallback = extractApiErrorMessage({}, status);
      assert.ok(fallback.length > 10 && !fallback.includes('[object Object]'));
    }

    // Mobile normalization helper
    assert.deepEqual(normalizeIndianMobileInput('+91 98450-12345'), {
      valid: true,
      normalized10: '9845012345',
      e164: '+919845012345',
    });
    assert.deepEqual(normalizeIndianMobileInput('09845012345'), {
      valid: true,
      normalized10: '9845012345',
      e164: '+919845012345',
    });
    assert.equal(normalizeIndianMobileInput('12345').valid, false);
  });

  it('Completes contractor, individual, company employer, worker registration, error checks, and restart persistence', async () => {
    const snaps = snapshotDataFiles([
      'users.json',
      'employer_profiles.json',
      'worker_profiles.json',
    ]);

    const app = createApp();
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const baseUrl = `http://127.0.0.1:${server.address().port}`;

    let restartServer = null;
    try {
      // 1. Validation failures return readable error strings (never bare Zod object / [object Object])
      const badPurposeRes = await fetch(`${baseUrl}/api/v1/auth/otp/request`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phoneNumber: '+919845088101', purpose: 'CUSTOMER_REGISTRATION' }),
      });
      assert.equal(badPurposeRes.status, 400);
      const badPurposeJson = await badPurposeRes.json();
      assert.equal(typeof badPurposeJson.error, 'string');
      assert.match(badPurposeJson.error, /purpose/i);

      const badPhoneRes = await fetch(`${baseUrl}/api/v1/auth/otp/request`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phoneNumber: '12345', purpose: 'REGISTER' }),
      });
      assert.equal(badPhoneRes.status, 400);
      const badPhoneJson = await badPhoneRes.json();
      assert.equal(typeof badPhoneJson.error, 'string');

      // 2. Valid Independent Contractor registration WITHOUT company name
      const contractorPhone = '+919845088101';
      const req1 = await requestSandboxOtp(baseUrl, contractorPhone, 'REGISTER');
      assert.equal(req1.status, 200);
      assert.equal(req1.json.sandboxMode, true);
      assert.match(req1.capturedOtp, /^\d{6}$/);

      // Wrong OTP rejects cleanly with 401 string error
      const wrongOtpRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: contractorPhone,
          otpCode: '000000',
          challengeId: req1.json.challengeId,
          purpose: 'REGISTER',
          role: 'CONTRACTOR',
          fullName: 'Ravi Contractor',
        }),
      });
      assert.equal(wrongOtpRes.status, 401);
      const wrongOtpJson = await wrongOtpRes.json();
      assert.equal(typeof wrongOtpJson.error, 'string');

      // Valid OTP succeeds & omits required company name cleanly
      const ver1Res = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: contractorPhone,
          otpCode: req1.capturedOtp,
          challengeId: req1.json.challengeId,
          purpose: 'REGISTER',
          role: 'CONTRACTOR',
          employerType: 'CONTRACTOR',
          fullName: 'Ravi Contractor',
        }),
      });
      assert.equal(ver1Res.status, 200);
      const ver1 = await ver1Res.json();
      assert.equal(ver1.user.primaryRole, 'CONTRACTOR');
      assert.equal(ver1.employerProfile.employerType, 'CONTRACTOR');
      assert.equal(ver1.employerProfile.organizationName, null);
      assert.ok(ver1.tokens.accessToken);

      // Missing/invalid challengeId rejects 401 cleanly
      const expiredRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: contractorPhone,
          otpCode: req1.capturedOtp,
          challengeId: 'otp_nonexistent_expired',
        }),
      });
      assert.equal(expiredRes.status, 401);

      // 3. Valid Business Employer registration WITH company name
      const companyPhone = '+919845088102';
      const req2 = await requestSandboxOtp(baseUrl, companyPhone, 'REGISTER');
      assert.equal(req2.status, 200);
      const ver2Res = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: companyPhone,
          otpCode: req2.capturedOtp,
          challengeId: req2.json.challengeId,
          purpose: 'REGISTER',
          role: 'BUSINESS_EMPLOYER',
          employerType: 'SMALL_BUSINESS',
          fullName: 'Meera Infra',
          companyName: 'Apex Civil Works',
        }),
      });
      assert.equal(ver2Res.status, 200);
      const ver2 = await ver2Res.json();
      assert.equal(ver2.user.primaryRole, 'BUSINESS_EMPLOYER');
      assert.equal(ver2.employerProfile.organizationName, 'Apex Civil Works');

      // 4. Individual Customer registration without company name + duplicate phone safe reuse
      const indPhone = '+919845088103';
      const req3 = await requestSandboxOtp(baseUrl, indPhone, 'REGISTER');
      const ver3Res = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: indPhone,
          otpCode: req3.capturedOtp,
          challengeId: req3.json.challengeId,
          purpose: 'REGISTER',
          role: 'INDIVIDUAL_EMPLOYER',
          employerType: 'INDIVIDUAL',
          fullName: 'Anand Homeowner',
        }),
      });
      assert.equal(ver3Res.status, 200);
      const ver3 = await ver3Res.json();
      assert.equal(ver3.user.primaryRole, 'INDIVIDUAL_EMPLOYER');
      assert.equal(ver3.alreadyRegistered, false);

      // 4b. Duplicate submission / Resend (2nd OTP request -> 200 resend; 3rd OTP verifies duplicate reuse cleanly; 4th OTP triggers 429 rate limit)
      const resendReq = await requestSandboxOtp(baseUrl, indPhone, 'REGISTER');
      assert.equal(resendReq.status, 200);
      const usersBeforeDup = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'users.json'), 'utf8')).length;
      const dupVerifyRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: indPhone,
          otpCode: resendReq.capturedOtp,
          challengeId: resendReq.json.challengeId,
          purpose: 'REGISTER',
          role: 'INDIVIDUAL_EMPLOYER',
          fullName: 'Anand Homeowner',
        }),
      });
      assert.equal(dupVerifyRes.status, 200);
      const dupVerify = await dupVerifyRes.json();
      assert.equal(dupVerify.alreadyRegistered, true);
      const usersAfterDup = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'users.json'), 'utf8')).length;
      assert.equal(usersAfterDup, usersBeforeDup, 'Duplicate registration must not create a second user row');

      // 3rd OTP succeeds cleanly (used after server restart test below), 4th OTP hits 3/10min rate limit -> 429
      const thirdReq = await requestSandboxOtp(baseUrl, indPhone, 'LOGIN');
      assert.equal(thirdReq.status, 200);
      const rateLimitReq = await requestSandboxOtp(baseUrl, indPhone, 'LOGIN');
      assert.equal(rateLimitReq.status, 429);
      assert.equal(typeof rateLimitReq.json.error, 'string');
      assert.match(rateLimitReq.json.error, /Rate limit/i);

      // Worker registration with SkillCategory normalization & location consent
      const workerPhone = '+919845088104';
      const wReq = await requestSandboxOtp(baseUrl, workerPhone, 'REGISTER');
      assert.equal(wReq.status, 200);
      const wVerRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: workerPhone,
          otpCode: wReq.capturedOtp,
          challengeId: wReq.json.challengeId,
          purpose: 'REGISTER',
          role: 'WORKER',
          fullName: 'Kiran Artisan',
          primarySkill: 'CARPENTRY',
          locationConsentGranted: true,
        }),
      });
      assert.equal(wVerRes.status, 200);
      const wVer = await wVerRes.json();
      assert.equal(wVer.user.primaryRole, 'WORKER');
      assert.equal(wVer.workerProfile.primaryOccupation, 'CARPENTER');

      // 5. Simulate backend server restart: fresh createApp() loads persisted contractor, company employer, individual & worker profiles from JSON files!
      const appRestarted = createApp();
      restartServer = http.createServer(appRestarted);
      await new Promise((resolve) => restartServer.listen(0, '127.0.0.1', resolve));
      const restartUrl = `http://127.0.0.1:${restartServer.address().port}`;

      // Verify login & /api/v1/auth/me works after backend restart
      const postRestartVerify = await fetch(`${restartUrl}/api/v1/auth/otp/verify`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: indPhone,
          otpCode: thirdReq.capturedOtp,
          challengeId: thirdReq.json.challengeId,
          purpose: 'LOGIN',
        }),
      });
      assert.equal(postRestartVerify.status, 200);
      const postRestartSession = await postRestartVerify.json();
      const meRes = await fetch(`${restartUrl}/api/v1/auth/me`, {
        headers: { Authorization: `Bearer ${postRestartSession.tokens.accessToken}` },
      });
      assert.equal(meRes.status, 200);
      const meJson = await meRes.json();
      assert.equal(meJson.user.fullName, 'Anand Homeowner');
      assert.equal(meJson.employerProfile.employerType, 'INDIVIDUAL');

      const diskUsers = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'users.json'), 'utf8'));
      const diskEmployers = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'employer_profiles.json'), 'utf8'));
      const diskWorkers = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'worker_profiles.json'), 'utf8'));
      assert.ok(diskUsers.some((u) => u.phoneNumber === '9845088101' && u.primaryRole === 'CONTRACTOR'));
      assert.ok(diskEmployers.some((e) => e.userId === ver1.user.id && e.employerType === 'CONTRACTOR'));
      assert.ok(diskEmployers.some((e) => e.userId === ver2.user.id && e.organizationName === 'Apex Civil Works'));
      assert.ok(diskWorkers.some((w) => w.userId === wVer.user.id && w.primaryOccupation === 'CARPENTER'));
    } finally {
      if (restartServer) await new Promise((resolve) => restartServer.close(resolve));
      await new Promise((resolve) => server.close(resolve));
      restoreDataFiles(snaps);
    }
  });
});

function wVerIdSuffix(users, phone10) {
  const found = users.find((u) => u.phoneNumber === phone10);
  return found ? found.id.replace('usr-', '') : '';
}
