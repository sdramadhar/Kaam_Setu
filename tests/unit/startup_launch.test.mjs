import { test, describe } from 'node:test';
import assert from 'node:assert/strict';

import {
  PilotManagementService,
  FieldSurveyService,
  BusinessOperationsService,
  StartupLaunchService,
} from '../../packages/provider-adapters/src/index.ts';

import {
  CreatePilotProgramSchema,
  SubmitFieldSurveySchema,
  CreateBusinessLeadSchema,
  ApproveLaunchAuditSchema,
} from '../../packages/validation/src/index.ts';

describe('Kaam Setu — Phase 14 Startup Launch, Pilot & Business Operations Suite', () => {

  test('LAUNCH-001: Pilot Management Service creates cohort and tracks enrollment capacity', () => {
    const validProgram = {
      code: 'BLR-WHT-LOG',
      name: 'Bengaluru Whitefield Warehouse Helpers Pilot',
      location: 'Whitefield, Bengaluru, Karnataka',
      cohort: 'BENGALURU_WHITEFIELD_LOGISTICS',
      targetWorkers: 40,
      targetEmployers: 8,
      startDate: '2026-12-01T00:00:00.000Z',
      endDate: '2026-12-31T23:59:59.000Z',
      leadCoordinator: 'Kavitha R. (Logistics Field Ops)',
    };

    const parsed = CreatePilotProgramSchema.safeParse(validProgram);
    assert.equal(parsed.success, true);

    const created = PilotManagementService.createProgram(parsed.data);
    assert.ok(created.id);
    assert.equal(created.status, 'PREPARATION');
    assert.equal(created.enrolledWorkers, 0);

    // Enroll worker
    const enrollResult = PilotManagementService.enrollParticipant(created.id, 'WORKER');
    assert.equal(enrollResult.success, true);
    assert.equal(enrollResult.program.enrolledWorkers, 1);
    assert.equal(enrollResult.program.status, 'RECRUITING');
  });

  test('LAUNCH-002: Field Survey Service records qualitative responses and computes income uplift', () => {
    const surveyInput = {
      pilotProgramId: 'pilot_blr_001',
      respondentType: 'WORKER',
      respondentId: 'usr_wrk_test_101',
      respondentName: 'Manjunath (Carpenter)',
      primaryTrade: 'CARPENTER',
      languageUsed: 'kn',
      easeOfUseRating: 5,
      wageFairnessRating: 5,
      safetyConfidenceRating: 5,
      recommendToPeer: true,
      dailyIncomePrePlatformPaise: 60000, // ₹600
      dailyIncomePostPlatformPaise: 90000, // ₹900 (+50% lift)
      reportedDisputeEncountered: false,
      verbatimFeedback: 'Direct daily bookings without agent deduction saved my monthly rent.',
      surveyorName: 'Priya S.',
    };

    const parsed = SubmitFieldSurveySchema.safeParse(surveyInput);
    assert.equal(parsed.success, true);

    const survey = FieldSurveyService.submitSurvey(parsed.data);
    assert.ok(survey.id);

    const aggregates = FieldSurveyService.getSurveyAggregateMetrics('pilot_blr_001');
    assert.ok(aggregates.totalResponses >= 2);
    assert.ok(aggregates.averageEaseOfUseRating >= 4.0);
    assert.ok(aggregates.averageDailyIncomeLiftPercent > 40);
    assert.equal(aggregates.recommendationRatePercent, 100);
  });

  test('LAUNCH-003: Business Operations Service captures inbound B2B lead and updates lifecycle status', () => {
    const leadInput = {
      businessName: 'Apex Infrastructure Developers',
      contactPerson: 'Karan Mehra',
      contactEmail: 'karan@apexinfra.example.in',
      contactPhone: '9845112233',
      city: 'Bengaluru',
      industryCategory: 'Infrastructure',
      estimatedDailyWorkforceNeeded: 80,
      tierInterest: 'ENTERPRISE_CONTROL_TOWER',
      notes: 'Requires 40 carpenters and 40 steel benders with automated timesheets.',
    };

    const parsed = CreateBusinessLeadSchema.safeParse(leadInput);
    assert.equal(parsed.success, true);

    const lead = BusinessOperationsService.createLead(parsed.data);
    assert.ok(lead.id);
    assert.equal(lead.status, 'NEW_INQUIRY');

    const update = BusinessOperationsService.updateLeadStatus(lead.id, 'DEMO_SCHEDULED', 'Demo planned for Monday 10 AM');
    assert.equal(update.success, true);
    assert.equal(update.lead.status, 'DEMO_SCHEDULED');

    // Verify pricing tiers structure
    const plans = BusinessOperationsService.getCommercialPricingPlans();
    assert.equal(plans.length, 3);
    assert.equal(plans[0].planCode, 'STARTER_DIRECT');
    assert.equal(plans[1].planCode, 'GROWTH_CONTRACTOR');
    assert.equal(plans[2].planCode, 'ENTERPRISE_CONTROL_TOWER');
  });

  test('LAUNCH-004: Startup Launch Service enforces Four-Eyes dual approval gate before public release', () => {
    const auditBefore = StartupLaunchService.getAuditStatus();
    assert.equal(auditBefore.canInitiatePublicPilot, false);

    // Sign-off step 1: Lead Engineer
    const signOff1 = StartupLaunchService.approveLaunchAudit({
      approverRole: 'LEAD_ENGINEER',
      approverName: 'Sanjay Raman (CTO & Lead Architect)',
      confirmationToken: 'SIGN_OFF_CONFIRMED',
      decisionNotes: 'Architecture, pessimistic concurrency, and unit test suites fully passing.',
    });
    assert.equal(signOff1.success, true);
    assert.equal(signOff1.audit.fourEyesApprovalGranted, false);

    // Sign-off step 2: Operations Head
    const signOff2 = StartupLaunchService.approveLaunchAudit({
      approverRole: 'OPERATIONS_HEAD',
      approverName: 'Aarti Kulkarni (Head of Field Operations)',
      confirmationToken: 'SIGN_OFF_CONFIRMED',
      decisionNotes: 'Field teams deployed in Koramangala and HSR Layout; Seva Kendras ready.',
    });
    assert.equal(signOff2.success, true);
    assert.equal(signOff2.audit.fourEyesApprovalGranted, true);
    assert.equal(signOff2.audit.canInitiatePublicPilot, true);
    assert.equal(signOff2.audit.launchReadinessScorePercent, 100);
  });
});
