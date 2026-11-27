import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ProductionHealthInspectionService,
  DisasterRecoveryManagementService,
  CloudFinOpsService,
} from '../../packages/provider-adapters/src/index.ts';

test('PROD-001: Detailed Production Health & Component Readiness', () => {
  const health = ProductionHealthInspectionService.getDetailedHealth();
  assert.equal(health.status, 'HEALTHY');
  assert.equal(health.version, 'v0.9.0-rc.1');
  assert.equal(health.gitCommitSha.length >= 7, true);
  assert.ok(health.uptimeSeconds >= 0);

  // Components health
  assert.equal(health.components.database.status, 'HEALTHY');
  assert.ok(health.components.database.latencyMs < 100);
  assert.equal(health.components.redis.status, 'HEALTHY');
  assert.ok(health.components.redis.latencyMs < 50);
  assert.equal(health.components.eventQueue.status, 'HEALTHY');
  assert.equal(health.components.aiEngine.mode, 'SANDBOX', 'AI engine must default to deterministic sandbox mode');
});

test('PROD-002: DevSecOps Security Invariants & Audit Summary', () => {
  const audit = ProductionHealthInspectionService.getSecurityAuditSummary();
  assert.equal(audit.livePaymentsEnabled, false, 'Live payments must be disabled by default');
  assert.equal(audit.strictRateLimitingEnabled, true);
  assert.equal(audit.fourEyesApprovalEnforced, true);
  assert.equal(audit.jwtAlgorithm, 'RS256');
  assert.equal(audit.dpdpPrivacyCompliant, true);
});

test('PROD-003: Disaster Recovery, Encrypted Backup & Point-in-Time Recovery', () => {
  const backups = DisasterRecoveryManagementService.listBackups();
  assert.ok(backups.length >= 1);
  const baseline = backups[0];
  assert.equal(baseline.status, 'VERIFIED');
  assert.equal(baseline.rpoMinutesTarget, 15, 'Target RPO must be <= 15 minutes');
  assert.equal(baseline.rtoMinutesTarget, 60, 'Target RTO must be <= 60 minutes');
  assert.equal(baseline.pointInTimeRecoveryEnabled, true);
  assert.ok(baseline.storageTarget.startsWith('gs://kaamsetu-backups-asia-south1'));

  // Trigger manual DR drill
  const manualBackup = DisasterRecoveryManagementService.triggerBackup({
    environment: 'PRODUCTION',
    storageTarget: 'gs://kaamsetu-backups-asia-south1/manual',
    requestedBy: 'usr_devops_lead_01',
  });
  assert.ok(manualBackup.backupId.startsWith('bak_manual_'));
  assert.equal(manualBackup.status, 'VERIFIED');
  assert.equal(manualBackup.requestedBy, 'usr_devops_lead_01');
});

test('PROD-004: Cloud FinOps Infrastructure Budget & Assumptions Verification', () => {
  const estimates = CloudFinOpsService.getCostEstimates();
  assert.equal(estimates.deploymentTier, 'PRODUCTION_GROWTH');
  assert.equal(estimates.currency, 'INR');
  assert.equal(estimates.monthlyTotalInrPaise, 4250000, 'Monthly estimate must be ₹42,500 (4,250,000 paise)');
  assert.ok(estimates.breakdownInrPaise.managedPostgres > 0);
  assert.ok(estimates.breakdownInrPaise.managedRedis > 0);
  assert.ok(estimates.breakdownInrPaise.containerCompute > 0);
  assert.ok(estimates.assumptions.length >= 3);
  assert.ok(estimates.assumptions.some((a) => a.includes('asia-south1')));
});
