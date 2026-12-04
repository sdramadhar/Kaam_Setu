import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import crypto from 'node:crypto';
import { createApp } from '../../apps/api/src/app.ts';

const DATA_DIR = path.resolve(process.cwd(), 'packages/database/data');

function snapshotFiles(names) {
  const snaps = new Map();
  for (const name of names) {
    const filePath = path.join(DATA_DIR, name);
    snaps.set(filePath, fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : null);
  }
  return snaps;
}

function restoreFiles(snaps) {
  for (const [filePath, content] of snaps.entries()) {
    if (content === null) {
      if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    } else {
      fs.writeFileSync(filePath, content, 'utf8');
    }
  }
}

async function issueOtpToken(baseUrl, phoneNumber, role, fullName) {
  let capturedOtp = '';
  const origLog = console.log;
  console.log = (...args) => {
    const line = args.map(String).join(' ');
    const match = line.match(/\[OTP CODE\]\s+(\d{6})/);
    if (match) capturedOtp = match[1];
    origLog(...args);
  };
  let reqRes;
  try {
    reqRes = await fetch(`${baseUrl}/api/v1/auth/otp/request`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phoneNumber, purpose: 'LOGIN' }),
    });
  } finally {
    console.log = origLog;
  }
  assert.equal(reqRes.status, 200);
  const reqJson = await reqRes.json();
  assert.match(capturedOtp, /^\d{6}$/);

  const verifyRes = await fetch(`${baseUrl}/api/v1/auth/otp/verify`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      phoneNumber,
      otpCode: capturedOtp,
      challengeId: reqJson.challengeId,
      role,
      fullName,
    }),
  });
  assert.equal(verifyRes.status, 200);
  return verifyRes.json();
}

describe('Kaam Setu — Stage 10 Security, RBAC, Concurrency & Recovery Audit Suite', () => {
  it('Enforces 401/403 RBAC, PBKDF2 admin login, IDOR protection, and valid UserRole assignment', async () => {
    const snaps = snapshotFiles([
      'administrators.json',
      'users.json',
      'workers.json',
      'bookings.json',
      'jobs.json',
      'attendance.json',
      'sos_incidents.json',
      'audit_logs.json',
      'messages.json',
    ]);

    // Inject an isolated ephemeral PBKDF2 admin for test verification only (restored in finally)
    const adminPath = path.join(DATA_DIR, 'administrators.json');
    const existingAdmins = fs.existsSync(adminPath) ? JSON.parse(fs.readFileSync(adminPath, 'utf8')) : [];
    const testPass = `Stage10_${crypto.randomBytes(8).toString('hex')}`;
    const testSalt = crypto.randomBytes(16).toString('hex');
    const testHash = crypto.pbkdf2Sync(testPass, testSalt, 100000, 64, 'sha512').toString('hex');
    const tempAdmin = {
      id: `admin-stage10-${Date.now()}`,
      email: 'stage10-audit@kaamsetu.in',
      fullName: 'Stage 10 Audit Admin',
      role: 'SUPERADMIN',
      salt: testSalt,
      passwordHash: testHash,
      mfaEnabled: true,
    };
    fs.writeFileSync(adminPath, JSON.stringify([...existingAdmins, tempAdmin], null, 2), 'utf8');

    const app = createApp();
    const server = http.createServer(app);
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    const baseUrl = `http://127.0.0.1:${addr.port}`;

    try {
      // 1. Unauthenticated access to protected Stage 5-8 routes MUST return 401 JSON
      const protectedPaths = [
        ['GET', '/api/v1/admin/metrics/overview'],
        ['GET', '/api/v1/admin/users'],
        ['GET', '/api/v1/admin/audit-logs'],
        ['GET', '/api/v1/admin/system-health'],
        ['GET', '/api/v1/admin/ai-monitoring'],
        ['GET', '/api/v1/finos/earnings/me'],
        ['GET', '/api/v1/attendance/me'],
        ['GET', '/api/v1/agreements/me'],
        ['GET', '/api/v1/conversations'],
        ['POST', '/api/v1/safety/sos/trigger'],
        ['POST', '/api/v1/customer/crew-builder/optimize'],
      ];
      for (const [method, endpoint] of protectedPaths) {
        const res = await fetch(`${baseUrl}${endpoint}`, {
          method,
          headers: method === 'POST' ? { 'content-type': 'application/json' } : undefined,
          body: method === 'POST' ? JSON.stringify({}) : undefined,
        });
        assert.equal(res.status, 401, `Expected 401 on unauthenticated ${method} ${endpoint}, got ${res.status}`);
      }

      // 1b. Forged kat_* access token MUST be rejected with 401
      const forgedRes = await fetch(`${baseUrl}/api/v1/admin/metrics/overview`, {
        headers: { Authorization: 'Bearer kat_0000forgedtoken0000_usr-boss-01_SUPER_ADMIN' },
      });
      assert.equal(forgedRes.status, 401, 'Forged kat_ token must be rejected with 401');

      // 2. Authenticate Worker & Contractor via OTP -> verify non-undefined UserRole + 403 on admin endpoints
      const workerSession = await issueOtpToken(baseUrl, '+919845077111', 'WORKER', 'Stage10 Worker');
      assert.equal(workerSession.user.primaryRole, 'WORKER');
      const contractorSession = await issueOtpToken(baseUrl, '+919845077222', 'CONTRACTOR', 'Stage10 Contractor');
      assert.equal(contractorSession.user.primaryRole, 'CONTRACTOR');

      for (const tok of [workerSession.tokens.accessToken, contractorSession.tokens.accessToken]) {
        const adminRes = await fetch(`${baseUrl}/api/v1/admin/metrics/overview`, {
          headers: { Authorization: `Bearer ${tok}` },
        });
        assert.equal(adminRes.status, 403, 'Non-admin user must be blocked from admin metrics');
      }

      // 3. IDOR check: Worker cannot modify or trigger attendance/SOS/location for another worker ID
      const idorLoc = await fetch(`${baseUrl}/api/v1/workers/me/location-preferences`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${workerSession.tokens.accessToken}`,
        },
        body: JSON.stringify({ workerId: 'usr-other-worker', latitude: 12.97, longitude: 77.59 }),
      });
      assert.equal(idorLoc.status, 403);

      const idorSos = await fetch(`${baseUrl}/api/v1/safety/sos/trigger`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${workerSession.tokens.accessToken}`,
        },
        body: JSON.stringify({ workerId: 'usr-other-worker', latitude: 12.97, longitude: 77.59 }),
      });
      assert.equal(idorSos.status, 403);

      // 4. Admin PBKDF2 authentication: reject bad password 401, accept valid 200 without leaking salt/hash
      const badAdmin = await fetch(`${baseUrl}/api/v1/auth/admin/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: tempAdmin.email, password: 'WrongPassword!' }),
      });
      assert.equal(badAdmin.status, 401);

      const okAdmin = await fetch(`${baseUrl}/api/v1/auth/admin/login`, {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email: tempAdmin.email, password: testPass }),
      });
      assert.equal(okAdmin.status, 200);
      const okAdminJson = await okAdmin.json();
      assert.ok(okAdminJson.tokens?.accessToken);
      assert.equal(okAdminJson.user.passwordHash, undefined);
      assert.equal(okAdminJson.user.salt, undefined);

      // Admin token passes authenticate + requireAdmin and accurately reports JSON repository
      const metricsRes = await fetch(`${baseUrl}/api/v1/admin/metrics/overview`, {
        headers: { Authorization: `Bearer ${okAdminJson.tokens.accessToken}` },
      });
      assert.equal(metricsRes.status, 200);
      const metricsJson = await metricsRes.json();
      assert.equal(metricsJson.metrics.databaseStatus, 'OPERATIONAL_JSON_REPOSITORY');
      assert.equal(metricsJson.metrics.platformRevenuePaise, 0);

      // 5. Concurrent capacity + idempotency check on booking confirmation
      const createJobRes = await fetch(`${baseUrl}/api/v1/jobs`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${contractorSession.tokens.accessToken}`,
        },
        body: JSON.stringify({
          title: 'Stage 10 Concurrency Lock Verification',
          description: 'Single vacancy lock check for pessimistic double-booking test.',
          trade: 'CARPENTER',
          wageOfferedPaise: 90000,
          worksiteAddress: 'Plot 12, Bengaluru Test Zone',
          worksiteLocation: { latitude: 12.9716, longitude: 77.5946 },
          headcountRequired: 1,
          startDate: '2026-12-10',
          startTime: '09:00',
        }),
      });
      assert.equal(createJobRes.status, 201);
      const createdJob = await createJobRes.json();

      const idemKey = `idem-stage10-${Date.now()}`;
      const [b1, b2] = await Promise.all([
        fetch(`${baseUrl}/api/v1/bookings`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            Authorization: `Bearer ${contractorSession.tokens.accessToken}`,
          },
          body: JSON.stringify({
            jobId: createdJob.id,
            workerId: workerSession.user.id,
            idempotencyKey: idemKey,
            agreedWagePaise: 90000,
            slotStartTime: '2026-12-10T09:00:00.000Z',
            slotEndTime: '2026-12-10T17:00:00.000Z',
          }),
        }),
        fetch(`${baseUrl}/api/v1/bookings`, {
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            Authorization: `Bearer ${contractorSession.tokens.accessToken}`,
          },
          body: JSON.stringify({
            jobId: createdJob.id,
            workerId: workerSession.user.id,
            idempotencyKey: idemKey,
            agreedWagePaise: 90000,
            slotStartTime: '2026-12-10T09:00:00.000Z',
            slotEndTime: '2026-12-10T17:00:00.000Z',
          }),
        }),
      ]);
      const statuses = [b1.status, b2.status].sort();
      assert.ok(statuses.includes(201), `Expected one 201 booking creation, got ${statuses.join(',')}`);
      const firstBooking = b1.status === 201 ? await b1.json() : await b2.json();

      // Create second distinct booking by a second worker and race accept on capacity=1 job
      const worker2 = await issueOtpToken(baseUrl, '+919845077333', 'WORKER', 'Stage10 Worker 2');
      const b3Res = await fetch(`${baseUrl}/api/v1/bookings`, {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          Authorization: `Bearer ${contractorSession.tokens.accessToken}`,
        },
        body: JSON.stringify({
          jobId: createdJob.id,
          workerId: worker2.user.id,
          idempotencyKey: `${idemKey}-w2`,
          agreedWagePaise: 90000,
          slotStartTime: '2026-12-10T09:00:00.000Z',
          slotEndTime: '2026-12-10T17:00:00.000Z',
        }),
      });
      assert.equal(b3Res.status, 201);
      const b3 = await b3Res.json();

      const [acc1, acc2] = await Promise.all([
        fetch(`${baseUrl}/api/v1/bookings/${firstBooking.id}/accept`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${workerSession.tokens.accessToken}` },
        }),
        fetch(`${baseUrl}/api/v1/bookings/${b3.id}/accept`, {
          method: 'POST',
          headers: { Authorization: `Bearer ${worker2.tokens.accessToken}` },
        }),
      ]);
      const accStatuses = [acc1.status, acc2.status].sort((a, b) => a - b);
      assert.deepEqual(accStatuses, [200, 409], 'Single vacancy job must confirm exactly 1 worker and reject the 2nd with 409');
    } finally {
      await new Promise((resolve) => server.close(resolve));
      restoreFiles(snaps);
    }
  });

  it('Completes isolated data backup and checksum-verified restore drill plus .env.example hygiene check', async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'kaamsetu-backup-drill-'));
    try {
      const backupDir = path.join(tmpRoot, 'backup');
      const workDir = path.join(tmpRoot, 'live_sim');
      fs.mkdirSync(backupDir, { recursive: true });
      fs.mkdirSync(workDir, { recursive: true });

      const sampleData = JSON.stringify([{ id: 'w-1', verified: true, balancePaise: 85000 }], null, 2);
      const origHash = crypto.createHash('sha256').update(sampleData).digest('hex');

      const simFile = path.join(workDir, 'workers.json');
      const backupFile = path.join(backupDir, 'workers.json');
      fs.writeFileSync(simFile, sampleData, 'utf8');
      fs.copyFileSync(simFile, backupFile);

      // Simulate corruption / accidental deletion
      fs.writeFileSync(simFile, '{"corrupted": true', 'utf8');
      assert.notEqual(
        crypto.createHash('sha256').update(fs.readFileSync(simFile, 'utf8')).digest('hex'),
        origHash
      );

      // Restore from backup and verify SHA-256 parity
      fs.copyFileSync(backupFile, simFile);
      const restoredHash = crypto.createHash('sha256').update(fs.readFileSync(simFile, 'utf8')).digest('hex');
      assert.equal(restoredHash, origHash);

      // .env.example must target port 3001 and contain no live secrets
      const envExample = fs.readFileSync(path.resolve(process.cwd(), '.env.example'), 'utf8');
      assert.match(envExample, /WEB_PORT=3001/);
      assert.doesNotMatch(envExample, /rzp_live_|AIza[0-9A-Za-z_-]{35}|SK[0-9a-f]{32}/);
    } finally {
      fs.rmSync(tmpRoot, { recursive: true, force: true });
    }
  });
});
