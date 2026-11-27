import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CentralMetricsRegistryService,
  LaborMarketIntelligenceService,
  SuperadminCommandService,
  ProviderHealthService,
  EnterpriseIntelligenceService,
} from '../../packages/provider-adapters/src/index.ts';

test('INT-001: Central Metrics Registry & Marketplace Overview Metrics', () => {
  const overview = CentralMetricsRegistryService.getMarketplaceOverview('Bengaluru');
  assert.ok(overview.registeredWorkersCount > 10000, 'Registered workers count must exceed 10k');
  assert.ok(overview.activeWorkersToday > 0);
  assert.ok(overview.jobFillRatePct > 90, 'Job fill rate should reflect healthy marketplace (>90%)');
  assert.equal(overview.onTimePayoutRatePct >= 95, true);
  assert.ok(overview.grossTransactionValuePaise > 0);
  assert.ok(overview.settledWagesPaise > 0);
  assert.ok(new Date(overview.dataFreshnessTimestamp).getTime() <= Date.now());
});

test('INT-002: Hyperlocal Labor Demand & Shortage Ratio Calculation', () => {
  const whitefieldDemand = LaborMarketIntelligenceService.getHyperlocalDemand('Bengaluru', 'MASON');
  assert.ok(whitefieldDemand.length >= 1);
  const mason = whitefieldDemand[0];
  assert.equal(mason.trade, 'MASON');
  assert.equal(mason.openPositions, 145);
  assert.equal(mason.availableWorkers, 110);
  assert.ok(mason.supplyDemandRatio < 1.0, 'Supply-demand ratio below 1.0 indicates shortage');
  assert.equal(mason.isShortage, true);
  assert.ok(mason.medianWageObservedPaise >= mason.minimumWageStatutoryPaise, 'Observed wage must meet or exceed statutory floor');

  const peenyaDemand = LaborMarketIntelligenceService.getHyperlocalDemand('Bengaluru', 'WELDER');
  assert.ok(peenyaDemand.length >= 1);
  const welder = peenyaDemand[0];
  assert.equal(welder.isShortage, false);
  assert.ok(welder.supplyDemandRatio >= 1.0);
});

test('INT-003: 7-Day Demand Forecasting with Prediction Bounds', () => {
  const forecast = LaborMarketIntelligenceService.getForecast7Day('MASON');
  assert.equal(forecast.length, 7, 'Must provide 7-day forecast points');
  for (const point of forecast) {
    assert.ok(point.predictedOpenPositions > 0);
    assert.ok(point.lowerConfidenceBound <= point.predictedOpenPositions);
    assert.ok(point.upperConfidenceBound >= point.predictedOpenPositions);
    assert.equal(point.baselineMethod, 'MOVING_AVERAGE_7D');
  }
});

test('INT-004: Geospatial Opportunity Heatmap & Privacy Coarsening', () => {
  const cells = LaborMarketIntelligenceService.getOpportunityHeatmap('Bengaluru');
  assert.ok(cells.length >= 3);
  for (const cell of cells) {
    assert.ok(cell.centroidLatitude >= 12.0 && cell.centroidLatitude <= 14.0);
    assert.ok(cell.centroidLongitude >= 77.0 && cell.centroidLongitude <= 78.0);
    assert.ok(cell.demandIntensity >= 0 && cell.demandIntensity <= 1.0);
    assert.equal(cell.isPrivacyCoarsened, true, 'Public heatmaps must be privacy-coarsened');
  }
});

test('INT-005: Superadmin Four-Eyes Approval Workflow & Self-Approval Rejection', () => {
  const requests = SuperadminCommandService.listApprovalRequests();
  assert.ok(requests.length >= 1);
  const req = requests[0];

  // Self-approval attempt by the requester must fail
  assert.throws(() => {
    SuperadminCommandService.decideApprovalRequest({
      requestId: req.id,
      reviewerUserId: req.requestedByUserId, // Same user!
      decision: 'APPROVED',
      reviewNote: 'Self approving',
    });
  }, /Self-approval strictly forbidden/);

  // Independent reviewer approval
  const approved = SuperadminCommandService.decideApprovalRequest({
    requestId: req.id,
    reviewerUserId: 'usr_superadmin_senior_02',
    decision: 'APPROVED',
    reviewNote: 'Verified repeated policy violations, approved suspension',
  });
  assert.equal(approved.status, 'APPROVED');
  assert.equal(approved.reviewedByUserId, 'usr_superadmin_senior_02');
});

test('INT-006: Operational Alerts & Deduplication Tracking', () => {
  const alerts = SuperadminCommandService.listAlerts();
  assert.ok(alerts.length >= 2);
  const unacknowledged = alerts.find((a) => !a.isAcknowledged);
  assert.ok(unacknowledged !== undefined);

  const acknowledged = SuperadminCommandService.acknowledgeAlert(
    unacknowledged.id,
    'usr_ops_lead_01'
  );
  assert.equal(acknowledged.isAcknowledged, true);
  assert.equal(acknowledged.acknowledgedByUserId, 'usr_ops_lead_01');
});

test('INT-007: Feature Flag Server-Side Enforcement & Provider Telemetry', () => {
  const flags = SuperadminCommandService.listFeatureFlags();
  assert.ok(flags.length >= 3);
  const upiFlag = flags.find((f) => f.key === 'ENABLE_LIVE_UPI_PAYMENTS');
  assert.ok(upiFlag !== undefined);
  assert.equal(upiFlag.isEnabled, false, 'Default sandbox payments must remain false');

  const updated = SuperadminCommandService.updateFeatureFlag(
    'ENABLE_LIVE_UPI_PAYMENTS',
    true,
    50
  );
  assert.equal(updated.isEnabled, true);
  assert.equal(updated.rolloutPercentage, 50);

  // Provider Telemetry Check
  const providers = ProviderHealthService.getProviderStatuses();
  assert.ok(providers.length >= 5);
  for (const p of providers) {
    assert.equal(p.status, 'HEALTHY');
    assert.ok(p.latencyMs >= 0);
  }
});

test('INT-008: Enterprise Workforce Planning & AI Business Copilot', () => {
  const plan = EnterpriseIntelligenceService.createWorkforcePlan({
    organizationId: 'org_sobha_infra_01',
    projectName: 'Sarjapur Residential Towers Block C',
    targetStartDate: '2026-12-01',
    targetEndDate: '2027-02-28',
    budgetPaise: 450000000, // ₹45 Lakhs
    requirements: [
      { trade: 'MASON', headcount: 15, skillLevel: 'INTERMEDIATE' },
      { trade: 'WELDER', headcount: 8, skillLevel: 'ADVANCED' },
      { trade: 'ELECTRICIAN', headcount: 6, skillLevel: 'ADVANCED' },
    ],
  });

  assert.ok(plan.id.startsWith('wfp_'));
  assert.equal(plan.totalHeadcountNeeded, 29);
  assert.equal(plan.status, 'ACTIVE');

  // Business Copilot Query Tests
  const copilotDemandAnswer = EnterpriseIntelligenceService.answerBusinessQuery(
    'Which trades have the highest shortage in Bengaluru?',
    'Bengaluru'
  );
  assert.ok(copilotDemandAnswer.answer.includes('Masons in Whitefield'));
  assert.equal(copilotDemandAnswer.citedMetric, 'hyperlocal_demand_observations');

  const copilotWageAnswer = EnterpriseIntelligenceService.answerBusinessQuery(
    'What are the observed daily wage rates for construction trades?',
    'Bengaluru'
  );
  assert.ok(copilotWageAnswer.answer.includes('Welders ₹1,100/day'));
  assert.equal(copilotWageAnswer.citedMetric, 'median_wage_settled_paise');
});
