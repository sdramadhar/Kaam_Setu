import { describe, it } from 'node:test';
import assert from 'node:assert';
import {
  EnterpriseOrganizationService,
  EnterpriseWorksiteService,
  SmartShiftOptimizerEngine,
  EnterpriseDispatchEngine,
  WorkforceWaitlistAndReplacementService,
  WorkforceSimulationEngine,
  CsvWorkforceImportValidator,
} from '../../packages/provider-adapters/src/index.ts';
import {
  SkillCategory,
  EnterpriseRole,
  InvitationStatus,
  DispatchBatchStatus,
} from '../../packages/shared-types/src/index.ts';

describe('Kaam Setu — Phase 6 Enterprise Workforce Management & Dispatch Suite', () => {
  describe('1. Enterprise Multi-Organization & Strict Tenant Isolation', () => {
    it('Creates organization with initial owner member', () => {
      const org = EnterpriseOrganizationService.createOrganization({
        id: 'org_test_infra',
        name: 'InfraWorks Mega Projects',
        type: 'ENTERPRISE',
        contactPhone: '9845012345',
        ownerUserId: 'usr_owner_alpha',
        ownerName: 'Alpha Director',
      });

      assert.strictEqual(org.id, 'org_test_infra');
      assert.strictEqual(org.name, 'InfraWorks Mega Projects');

      // Access allowed for owner
      const isAllowed = EnterpriseOrganizationService.verifyAccess('usr_owner_alpha', 'org_test_infra');
      assert.strictEqual(isAllowed, true);
    });

    it('Strictly denies access to members from another organization (Tenant Isolation)', () => {
      // Create separate tenant
      EnterpriseOrganizationService.createOrganization({
        id: 'org_tenant_beta',
        name: 'Beta Facility Management',
        type: 'SMALL_BUSINESS',
        contactPhone: '9845099999',
        ownerUserId: 'usr_owner_beta',
        ownerName: 'Beta Manager',
      });

      // User from Beta attempting to access Alpha organization
      const crossTenantAccess = EnterpriseOrganizationService.verifyAccess('usr_owner_beta', 'org_test_infra');
      assert.strictEqual(crossTenantAccess, false);
    });

    it('Enforces granular RBAC scopes for organization actions', () => {
      EnterpriseOrganizationService.addMember('org_test_infra', {
        organizationId: 'org_test_infra',
        userId: 'usr_auditor_gamma',
        userName: 'Gamma Auditor',
        userPhone: '9845088888',
        role: EnterpriseRole.READ_ONLY_AUDITOR,
      });

      // Auditor can access org, but cannot perform admin/owner actions
      const canRead = EnterpriseOrganizationService.verifyAccess('usr_auditor_gamma', 'org_test_infra');
      assert.strictEqual(canRead, true);

      const canAdmin = EnterpriseOrganizationService.verifyAccess('usr_auditor_gamma', 'org_test_infra', [
        EnterpriseRole.ORGANIZATION_OWNER,
        EnterpriseRole.ORGANIZATION_ADMIN,
      ]);
      assert.strictEqual(canAdmin, false);
    });
  });

  describe('2. Multi-Worksite Management & Supervisor Access Boundaries', () => {
    it('Creates worksite with PostGIS geofence and supervisor mapping', () => {
      const worksite = EnterpriseWorksiteService.createWorksite({
        organizationId: 'org_test_infra',
        worksiteCode: 'WS-BLR-01',
        name: 'Whitefield Commercial Tower B',
        address: 'ITPL Main Road, Whitefield',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560066',
        location: { latitude: 12.9845, longitude: 77.7321 },
        geofenceRadiusMeters: 75,
        maxWorkforceCapacity: 150,
        operatingHours: { open: '08:00', close: '18:00' },
        assignedSupervisorIds: ['usr_sup_ramesh'],
        safetyRequirements: ['HELMET', 'BOOTS', 'HARNESS'],
        emergencyContact: { name: 'Emergency Desk', phone: '9845011111' },
        status: 'ACTIVE',
      });

      assert.ok(worksite.id.startsWith('ws_ent_'));
      assert.strictEqual(worksite.maxWorkforceCapacity, 150);

      // Verify supervisor authorization boundary
      assert.strictEqual(EnterpriseWorksiteService.isSupervisorAuthorized('usr_sup_ramesh', worksite.id), true);
      assert.strictEqual(EnterpriseWorksiteService.isSupervisorAuthorized('usr_unauthorized_sup', worksite.id), false);
    });
  });

  describe('3. Smart Shift Conflict Detection & Optimization', () => {
    it('Detects and prevents overlapping shift assignments for the same worker', () => {
      const existing = [
        { shiftDate: '2026-11-28', startTime: '08:00', endTime: '16:00' },
      ];

      // Overlapping shift on same day
      const overlap = SmartShiftOptimizerEngine.detectSchedulingConflict(existing, {
        shiftDate: '2026-11-28',
        startTime: '14:00',
        endTime: '22:00',
      });
      assert.strictEqual(overlap.hasConflict, true);
      assert.ok(overlap.reason?.includes('Overlapping shift detected'));
    });

    it('Enforces mandatory 8-hour rest interval between shifts', () => {
      const existing = [
        { shiftDate: '2026-11-28', startTime: '08:00', endTime: '16:00' },
      ];

      // Starting next shift only 4 hours after (16:00 to 20:00 = 4 hrs rest)
      const restViolation = SmartShiftOptimizerEngine.detectSchedulingConflict(existing, {
        shiftDate: '2026-11-28',
        startTime: '20:00',
        endTime: '04:00',
      });
      assert.strictEqual(restViolation.hasConflict, true);
      assert.ok(restViolation.reason?.includes('Insufficient mandatory rest interval'));
    });

    it('Optimizes multi-worker shift allocation respecting constraints', () => {
      const slots = [
        { trade: SkillCategory.MASON, count: 1, shiftDate: '2026-11-28', startTime: '08:00', endTime: '16:00' },
        { trade: SkillCategory.ELECTRICIAN, count: 1, shiftDate: '2026-11-28', startTime: '08:00', endTime: '16:00' },
      ];

      const candidates = [
        {
          workerId: 'w_mason_1',
          workerName: 'Mason Kumar',
          trade: SkillCategory.MASON,
          existingShifts: [],
          hourlyRatePaise: 12000,
          reliabilityScore: 0.95,
        },
        {
          workerId: 'w_elec_1',
          workerName: 'Electrician Suresh',
          trade: SkillCategory.ELECTRICIAN,
          existingShifts: [{ shiftDate: '2026-11-28', startTime: '08:00', endTime: '16:00' }], // Busy
          hourlyRatePaise: 13000,
          reliabilityScore: 0.90,
        },
        {
          workerId: 'w_elec_2',
          workerName: 'Electrician Ramesh',
          trade: SkillCategory.ELECTRICIAN,
          existingShifts: [], // Available
          hourlyRatePaise: 12500,
          reliabilityScore: 0.92,
        },
      ];

      const schedule = SmartShiftOptimizerEngine.optimizeShiftSchedule(slots, candidates);
      assert.strictEqual(schedule.feasible, true);
      assert.strictEqual(schedule.scheduledAssignments.length, 2);
      assert.ok(schedule.scheduledAssignments.some((s) => s.workerId === 'w_elec_2'));
      assert.ok(!schedule.scheduledAssignments.some((s) => s.workerId === 'w_elec_1')); // Busy worker excluded
    });
  });

  describe('4. Intelligent Dispatch & Concurrency-Safe Booking Bounds', () => {
    it('Creates dispatch batch with expiring invitations', () => {
      const batch = EnterpriseDispatchEngine.createDispatchBatch(
        'org_test_infra',
        'wfr_101',
        [
          { workerId: 'w_1', workerName: 'Worker A', workerPhone: '9845011111', trade: SkillCategory.MASON, offeredDailyWagePaise: 90000 },
          { workerId: 'w_2', workerName: 'Worker B', workerPhone: '9845022222', trade: SkillCategory.MASON, offeredDailyWagePaise: 90000 },
        ],
        60
      );

      assert.strictEqual(batch.invitationsCount, 2);
      assert.strictEqual(batch.status, DispatchBatchStatus.INVITING);
    });

    it('Rejects overbooking when requirement capacity has already been filled', () => {
      const batch = EnterpriseDispatchEngine.createDispatchBatch(
        'org_test_infra',
        'wfr_102',
        [
          { workerId: 'w_first', workerName: 'Fast Worker', workerPhone: '9845011111', trade: SkillCategory.MASON, offeredDailyWagePaise: 90000 },
          { workerId: 'w_second', workerName: 'Slow Worker', workerPhone: '9845022222', trade: SkillCategory.MASON, offeredDailyWagePaise: 90000 },
        ]
      );

      // First worker accepts: capacity reaches 1 of 1
      const res1 = EnterpriseDispatchEngine.respondToInvitation(batch.invitations[0].id, true, 0, 1);
      assert.strictEqual(res1.success, true);
      assert.strictEqual(res1.status, InvitationStatus.ACCEPTED);

      // Second worker tries to accept: rejected because 1 >= 1 capacity reached
      const res2 = EnterpriseDispatchEngine.respondToInvitation(batch.invitations[1].id, true, 1, 1);
      assert.strictEqual(res2.success, false);
      assert.ok(res2.error?.includes('Capacity reached'));
    });
  });

  describe('5. Intelligent Waitlists & Priority Replacement Recommendations', () => {
    it('Orders waitlist entries by reliability score and proximity', () => {
      WorkforceWaitlistAndReplacementService.addToWaitlist({
        workforceRequestId: 'wfr_200',
        workerId: 'w_near_low',
        workerName: 'Near Worker',
        trade: SkillCategory.PLUMBER,
        reliabilityScore: 0.80,
        distanceKm: 2.0,
      });

      WorkforceWaitlistAndReplacementService.addToWaitlist({
        workforceRequestId: 'wfr_200',
        workerId: 'w_far_high',
        workerName: 'Pro Worker',
        trade: SkillCategory.PLUMBER,
        reliabilityScore: 0.98,
        distanceKm: 4.5,
      });

      const ordered = WorkforceWaitlistAndReplacementService.getOrderedWaitlist('wfr_200');
      assert.strictEqual(ordered[0].workerId, 'w_far_high'); // Higher reliability prioritized
    });

    it('Recommends replacement candidates with estimated arrival times upon cancellation', () => {
      const worksiteLoc = { latitude: 12.9800, longitude: 77.7300 };
      const pool = [
        { workerId: 'rep_1', workerName: 'Mason X', trade: SkillCategory.MASON, location: { latitude: 12.9820, longitude: 77.7310 }, dailyRatePaise: 85000, reliabilityScore: 0.96 },
        { workerId: 'rep_2', workerName: 'Mason Y', trade: SkillCategory.MASON, location: { latitude: 12.9200, longitude: 77.6000 }, dailyRatePaise: 90000, reliabilityScore: 0.70 },
      ];

      const recs = WorkforceWaitlistAndReplacementService.recommendReplacements('asg_cancelled_1', SkillCategory.MASON, worksiteLoc, pool);
      assert.strictEqual(recs.length, 2);
      assert.strictEqual(recs[0].workerId, 'rep_1');
      assert.ok(recs[0].matchScore > recs[1].matchScore);
    });
  });

  describe('6. CSV Import Validation & Spreadsheet Formula Injection Defense', () => {
    it('Sanitizes dangerous formula injection characters in CSV cells', () => {
      const sanitized1 = CsvWorkforceImportValidator.sanitizeCellValue('=cmd|/C calc!A0');
      assert.strictEqual(sanitized1, "'=cmd|/C calc!A0");

      const sanitized2 = CsvWorkforceImportValidator.sanitizeCellValue('+123456');
      assert.strictEqual(sanitized2, "'+123456");

      const sanitized3 = CsvWorkforceImportValidator.sanitizeCellValue('ELECTRICIAN');
      assert.strictEqual(sanitized3, 'ELECTRICIAN');
    });

    it('Parses and validates clean CSV workforce requirement rows', () => {
      const csv = `trade,count,daily_rate_rupees\nELECTRICIAN,5,850\nMASON,10,900`;
      const result = CsvWorkforceImportValidator.parseAndValidateCsv(csv);
      assert.strictEqual(result.success, true);
      assert.strictEqual(result.validItems.length, 2);
      assert.strictEqual(result.validItems[0].dailyRatePaise, 85000);
      assert.strictEqual(result.validItems[1].countRequired, 10);
    });

    it('Rejects invalid trade or illegal wage rates below statutory floor', () => {
      const badCsv = `trade,count,daily_rate_rupees\nASTRONAUT,5,200`;
      const result = CsvWorkforceImportValidator.parseAndValidateCsv(badCsv);
      assert.strictEqual(result.success, false);
      assert.ok(result.errors.length >= 2);
    });
  });

  describe('7. Workforce Simulation Digital Twin Engine', () => {
    it('Simulates demand surge and absenteeism without altering real operational state', () => {
      const sim = WorkforceSimulationEngine.simulateScenario(
        'org_test_infra',
        'Terrace Monsoon Surge Scenario',
        50, // baseline headcount
        4250000, // ₹42,500
        20, // +20% demand surge -> 60 required
        10, // 10% absenteeism -> 45 available
        5500000 // ₹55,000 budget
      );

      assert.strictEqual(sim.demandSurgePct, 20);
      assert.strictEqual(sim.estimatedStaffingDeficit, 15); // 60 - 45 = 15 deficit
      assert.strictEqual(sim.isFeasible, false); // Infeasible due to staffing deficit
      assert.ok(sim.warnings.length > 0);
    });
  });
});
