import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  KaamSetuLaunchOS,
  KaamSetuBusinessOS,
  KaamSetuGrowthOS,
} from '../../packages/provider-adapters/src/index.ts';

describe('Kaam Setu — Phase 19 Commercial Startup LaunchOS, BusinessOS & GrowthOS Suite', () => {
  it('LCH-001: LaunchOS tracks current state and blocks illegal state skips', () => {
    const launchState = KaamSetuLaunchOS.getLaunchState();
    assert.ok(launchState.currentLaunchState);
    assert.equal(typeof launchState.mandatoryChecklistScorePercent, 'number');

    // Attempt invalid transition directly from current state to LIVE without approvals
    const res = KaamSetuLaunchOS.transitionState({
      toState: 'LIVE',
      authorizedBy: 'UnauthorizedActor',
      reason: 'Attempting premature jump to live',
    });
    assert.equal(res.success, false);
    assert.match(res.error || '', /Illegal state transition/);
  });

  it('LCH-002: LaunchOS permits legal state transitions with audit trail', () => {
    // Legal transition from PILOT_READY -> PILOT_VALIDATED
    const res = KaamSetuLaunchOS.transitionState({
      toState: 'PILOT_VALIDATED',
      authorizedBy: 'FieldOpsLead',
      reason: 'Physical mobile rehearsal and survey protocols verified',
    });
    assert.equal(res.success, true);
    assert.equal(res.state, 'PILOT_VALIDATED');

    const updated = KaamSetuLaunchOS.getLaunchState();
    assert.equal(updated.currentLaunchState, 'PILOT_VALIDATED');
    const lastHistory = updated.history[updated.history.length - 1];
    assert.equal(lastHistory.toState, 'PILOT_VALIDATED');
    assert.equal(lastHistory.authorizedBy, 'FieldOpsLead');
  });

  it('BUS-001: BusinessOS provides transparent tiered subscription plans in integer paise', () => {
    const plans = KaamSetuBusinessOS.listPlans();
    assert.ok(plans.length >= 4);

    const workerFree = plans.find((p) => p.id === 'PLAN_WORKER_FREE');
    assert.ok(workerFree);
    assert.equal(workerFree.pricePaisePerMonth, 0, 'Worker access must strictly be 0 paise');

    const employerPro = plans.find((p) => p.id === 'PLAN_EMPLOYER_PRO');
    assert.ok(employerPro);
    assert.equal(employerPro.pricePaisePerMonth, 49900, 'Employer Pro must be 49900 paise (₹499.00)');
    assert.equal(employerPro.maxActiveJobPostings, 10);
    assert.equal(employerPro.multiWorksiteSupported, true);
  });

  it('BUS-002: BusinessOS creates idempotent subscriptions and enforces feature entitlements', () => {
    const employerId = 'emp_test_startup_42';
    const subRes1 = KaamSetuBusinessOS.subscribe({
      employerId,
      planId: 'PLAN_EMPLOYER_PRO',
      idempotencyKey: 'idemp_sub_token_999',
    });
    assert.equal(subRes1.success, true);
    assert.equal(subRes1.subscription.planId, 'PLAN_EMPLOYER_PRO');
    assert.equal(subRes1.subscription.status, 'ACTIVE');

    // Repeated call with same idempotency key
    const subRes2 = KaamSetuBusinessOS.subscribe({
      employerId,
      planId: 'PLAN_EMPLOYER_PRO',
      idempotencyKey: 'idemp_sub_token_999',
    });
    assert.equal(subRes2.subscription.id, subRes1.subscription.id);

    // Entitlement check
    const entitlement = KaamSetuBusinessOS.checkEntitlement(employerId, 'CAN_POST_JOB');
    assert.equal(entitlement.allowed, true);
    assert.equal(entitlement.maxAllowedJobs, 10);
  });

  it('GRW-001: GrowthOS manages city market configuration and statutory wage floors', () => {
    const markets = KaamSetuGrowthOS.listMarkets();
    assert.ok(markets.length >= 3);

    const blr = KaamSetuGrowthOS.getMarket('BLR');
    assert.ok(blr);
    assert.equal(blr.cityName, 'Bengaluru');
    assert.equal(blr.status, 'ACTIVE');
    assert.equal(blr.statutoryDailyFloorPaise, 65000); // ₹650 statutory floor
    assert.ok(blr.supportedLanguages.includes('kn'));

    // Legal status transition from RESEARCH -> PILOT for Mumbai (BOM)
    const updateRes = KaamSetuGrowthOS.updateMarketStatus('BOM', 'PILOT', 'CityDirector');
    assert.equal(updateRes.success, true);
    assert.equal(updateRes.market?.status, 'PILOT');
  });

  it('GRW-002: GrowthOS provides founder intelligence metrics with 0% worker deduction invariant', () => {
    const metrics = KaamSetuGrowthOS.getFounderIntelligenceMetrics();
    assert.ok(metrics.financialsPaise);
    assert.equal(
      metrics.financialsPaise.netPlatformCommissionPaise,
      0,
      '0% worker deduction invariant must hold true'
    );
    assert.ok(metrics.operationalReliability.apiUptimePercent >= 99.9);
    assert.equal(metrics.communityImpact.dailyIncomeUpliftPercent, 54.5);
  });
});
