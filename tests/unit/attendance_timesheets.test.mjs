import test from 'node:test';
import assert from 'node:assert/strict';

import {
  DynamicQRChallengeService,
  DigitalAttendanceEngine,
  SmartBreakManagementService,
  DigitalTimesheetEngine,
  AttendanceCorrectionAndDisputeService,
  WorkCompletionVerificationService,
  PayrollPreparationService,
} from '../../packages/provider-adapters/src/index.ts';

import {
  AttendanceVerificationMethod,
  AttendanceState,
  TimesheetStatus,
  WorkCompletionStatus,
  DisputeStatus,
} from '../../packages/shared-types/src/index.ts';

test('ATT-001: Dynamic QR Code Attendance Generation & Cryptographic Verification', async (t) => {
  // 1. Generate challenge with 60 second validity
  const challenge = DynamicQRChallengeService.generateChallenge(
    'worksite_blr_01',
    'CHECK_IN',
    'shift_morning_01',
    60
  );

  assert.ok(challenge.challengeId.startsWith('qr_'));
  assert.equal(challenge.worksiteId, 'worksite_blr_01');
  assert.equal(challenge.action, 'CHECK_IN');
  assert.ok(challenge.nonce.length >= 16);
  assert.ok(challenge.signature.length >= 32);

  // 2. Validate valid QR redemption by worker
  const verification = DynamicQRChallengeService.verifyAndRedeemChallenge(
    challenge.challengeId,
    'worker_mukesh_01',
    challenge.nonce
  );

  assert.equal(verification.success, true);
  assert.equal(verification.worksiteId, 'worksite_blr_01');
  assert.equal(verification.action, 'CHECK_IN');

  // 3. Replay prevention for same worker
  const replayAttempt = DynamicQRChallengeService.verifyAndRedeemChallenge(
    challenge.challengeId,
    'worker_mukesh_01',
    challenge.nonce
  );
  assert.equal(replayAttempt.success, false);
  assert.match(replayAttempt.error || '', /QR replay detected/);

  // 4. Invalid nonce / signature mismatch rejection
  const tamperedAttempt = DynamicQRChallengeService.verifyAndRedeemChallenge(
    challenge.challengeId,
    'worker_suresh_02',
    'tampered_invalid_nonce_1234'
  );
  assert.equal(tamperedAttempt.success, false);
  assert.match(tamperedAttempt.error || '', /Cryptographic nonce mismatch/);

  // 5. Non-existent challenge lookup
  const nonExistent = DynamicQRChallengeService.verifyAndRedeemChallenge(
    'qr_non_existent_9999',
    'worker_suresh_02',
    'random_nonce'
  );
  assert.equal(nonExistent.success, false);
  assert.match(nonExistent.error || '', /QR challenge not found/);
});

test('ATT-002: Digital Attendance Engine Check-in, Check-out & Overlap Prevention', async (t) => {
  // 1. Successful check-in
  const checkInRes = DigitalAttendanceEngine.checkIn({
    workerId: 'worker_p7_101',
    workerName: 'Mukesh Kumar',
    assignmentId: 'assignment_p7_901',
    shiftId: 'shift_morning_01',
    worksiteId: 'worksite_blr_01',
    worksiteName: 'Bengaluru Tech Park Phase 2',
    organizationId: 'org_metro_01',
    verificationMethod: AttendanceVerificationMethod.DYNAMIC_QR,
  });

  assert.equal(checkInRes.success, true);
  assert.ok(checkInRes.session);
  const session = checkInRes.session;
  assert.equal(session.state, AttendanceState.CHECKED_IN);
  assert.equal(session.workerId, 'worker_p7_101');
  assert.equal(session.isVerified, true);

  // 2. Overlapping check-in rejection
  const overlapRes = DigitalAttendanceEngine.checkIn({
    workerId: 'worker_p7_101',
    workerName: 'Mukesh Kumar',
    assignmentId: 'assignment_p7_902',
    worksiteId: 'worksite_blr_01',
    worksiteName: 'Bengaluru Tech Park Phase 2',
    organizationId: 'org_metro_01',
    verificationMethod: AttendanceVerificationMethod.GEOFENCE_ONLY,
  });

  assert.equal(overlapRes.success, false);
  assert.match(overlapRes.error || '', /Active attendance session already in progress/);

  // 3. Successful check-out with 9 hours elapsed (540 mins gross)
  const nineHoursLater = new Date(Date.now() + 9 * 3600 * 1000).toISOString();
  const checkOutRes = DigitalAttendanceEngine.checkOut(
    session.id,
    AttendanceVerificationMethod.DYNAMIC_QR,
    nineHoursLater
  );

  assert.equal(checkOutRes.success, true);
  assert.ok(checkOutRes.session);
  const completedSession = checkOutRes.session;
  assert.equal(completedSession.state, AttendanceState.CHECKED_OUT);
  assert.ok(completedSession.totalWorkingMinutes >= 539);
  assert.ok(completedSession.overtimeMinutes >= 59); // 540 - 480 = 60 mins
});

test('ATT-003: Smart Break Management Tracking & Duration Calculation', async (t) => {
  // 1. Start lunch break
  const breakStartRes = SmartBreakManagementService.startBreak(
    'att_sess_test_1',
    'worker_p7_break_01',
    false,
    '45-minute standard lunch break'
  );

  assert.equal(breakStartRes.success, true);
  assert.ok(breakStartRes.breakSession);
  const lunch = breakStartRes.breakSession;
  assert.ok(lunch.id.startsWith('brk_'));
  assert.equal(lunch.isPaid, false);
  assert.equal(lunch.endTime, undefined);

  // 2. Cannot start overlapping break while one is open
  const overlapBreak = SmartBreakManagementService.startBreak(
    'att_sess_test_1',
    'worker_p7_break_01',
    true,
    'Rest break'
  );
  assert.equal(overlapBreak.success, false);
  assert.match(overlapBreak.error || '', /Worker already has an ongoing break session/);

  // 3. End lunch break
  const endRes = SmartBreakManagementService.endBreak(lunch.id);
  assert.equal(endRes.success, true);
  assert.ok(endRes.breakSession);
  assert.ok(endRes.breakSession.endTime !== undefined);
  assert.ok(endRes.breakSession.durationMinutes >= 1);
});

test('ATT-004: Digital Timesheet Engine With 1.5x Overtime & Integer Paise Precision', async (t) => {
  // Worker daily base rate: 80,000 paise (Rs. 800) for standard 8h (480 mins)
  // Hourly rate: 10,000 paise/hr
  // Worked: 9 hours total (540 mins)
  // Regular: 8h (480 mins) -> 80,000 paise
  // Overtime: 1h (60 mins) -> 1 * 10,000 * 1.5 = 15,000 paise
  // Expected gross: 95,000 paise (Rs. 950.00)
  const mockSession = {
    id: 'att_ts_session_01',
    workerId: 'worker_ts_01',
    workerName: 'Ramesh Sharma',
    assignmentId: 'assign_ts_01',
    worksiteId: 'worksite_blr_01',
    worksiteName: 'Bengaluru Tech Park',
    organizationId: 'org_metro_01',
    state: AttendanceState.CHECKED_OUT,
    checkInTimestamp: '2026-11-27T08:00:00Z',
    checkOutTimestamp: '2026-11-27T17:00:00Z',
    breakDurationMinutes: 0,
    totalWorkingMinutes: 540,
    overtimeMinutes: 60,
    isVerified: true,
    isDisputed: false,
    createdAt: '2026-11-27T08:00:00Z',
    updatedAt: '2026-11-27T17:00:00Z',
  };

  const timesheet = DigitalTimesheetEngine.generateTimesheet(
    mockSession,
    80000, // 80,000 paise base
    8,     // 8 hours standard
    1.5    // 1.5x overtime multiplier
  );

  assert.ok(timesheet.id.startsWith('ts_'));
  assert.equal(timesheet.baseWagePaise, 80000);
  assert.equal(timesheet.overtimeWagePaise, 15000);
  assert.equal(timesheet.grossEarnedPaise, 95000);
  assert.equal(timesheet.netPayablePaise, 95000);
  assert.equal(timesheet.status, TimesheetStatus.GENERATED);

  // Approve / Finalize timesheet
  const finalizeRes = DigitalTimesheetEngine.finalizeTimesheet(timesheet.id, 'supervisor_ramesh');
  assert.equal(finalizeRes.success, true);
  assert.equal(finalizeRes.timesheet.status, TimesheetStatus.FINALIZED);
  assert.equal(finalizeRes.timesheet.approvedBy, 'supervisor_ramesh');

  // Attempt to modify finalized timesheet is rejected (immutability)
  const refinalizeRes = DigitalTimesheetEngine.finalizeTimesheet(timesheet.id, 'admin_user');
  assert.equal(refinalizeRes.success, false);
  assert.match(refinalizeRes.error || '', /already finalized and cannot be modified/);
});

test('ATT-005: Attendance Correction Requests & Dispute Resolution Workflow', async (t) => {
  // 1. Submit Correction Request
  const correction = AttendanceCorrectionAndDisputeService.requestCorrection({
    attendanceSessionId: 'att_sess_009',
    workerId: 'worker_anand_01',
    reason: 'GPS glitch at entry gate caused 15 min check-in delay',
    requestedCheckInTime: '2026-11-27T08:00:00Z',
  });

  assert.ok(correction.id.startsWith('corr_'));
  assert.equal(correction.status, 'PENDING');

  // 2. Approve Correction
  const reviewRes = AttendanceCorrectionAndDisputeService.reviewCorrection(
    correction.id,
    true,
    'supervisor_sharma',
    'Verified with security guard register'
  );
  assert.equal(reviewRes.success, true);
  assert.equal(reviewRes.correction.status, 'APPROVED');

  // 3. Open Dispute
  const dispute = AttendanceCorrectionAndDisputeService.openDispute({
    attendanceSessionId: 'att_sess_009',
    timesheetId: 'ts_009',
    workerId: 'worker_anand_01',
    raisedByUserId: 'worker_anand_01',
    reason: 'Unrecorded 1 hour emergency concrete pouring overtime',
    disputedHours: 1.0,
  });

  assert.ok(dispute.id.startsWith('disp_'));
  assert.equal(dispute.status, DisputeStatus.OPEN);

  // 4. Resolve Dispute
  const resolveRes = AttendanceCorrectionAndDisputeService.resolveDispute(
    dispute.id,
    'RESOLVED',
    'Approved 60 minutes overtime with standard 1.5x multiplier compensation'
  );
  assert.equal(resolveRes.success, true);
  assert.equal(resolveRes.dispute.status, DisputeStatus.RESOLVED);
});

test('ATT-006: Work Completion Verification with Structured Milestones', async (t) => {
  // 1. Worker declares completion
  const declaration = WorkCompletionVerificationService.submitCompletion(
    'assign_plumbing_404',
    'worker_sunil_05',
    'worksite_blr_01',
    'All 3 bathrooms fitted and tested at 6 bar pressure for 30 minutes',
    [
      { task: 'PVC Pipe layout inspection', completed: true },
      { task: 'Pressure leak test', completed: true },
      { task: 'Site debris clearing', completed: true },
    ],
    2
  );

  assert.ok(declaration.id.startsWith('wcd_'));
  assert.equal(declaration.status, WorkCompletionStatus.COMPLETION_SUBMITTED);
  assert.equal(declaration.checklistItems.length, 3);
  assert.equal(declaration.evidencePhotosCount, 2);

  // 2. Supervisor approves completion
  const reviewRes = WorkCompletionVerificationService.approveCompletion(
    declaration.id,
    true
  );

  assert.equal(reviewRes.success, true);
  assert.equal(reviewRes.declaration.status, WorkCompletionStatus.COMPLETED);
  assert.equal(reviewRes.declaration.supervisorSignOff, true);
});

test('ATT-007: Payroll Preparation Deduplication & Idempotent Pre-Payout Locking', async (t) => {
  const mockFinalizedTimesheet = {
    id: 'ts_finalized_777',
    attendanceSessionId: 'att_finalized_777',
    workerId: 'worker_mukesh_01',
    workerName: 'Mukesh Kumar',
    worksiteId: 'worksite_blr_01',
    organizationId: 'org_metro_01',
    shiftDate: '2026-11-27',
    regularMinutes: 480,
    overtimeMinutes: 60,
    unpaidBreakMinutes: 30,
    paidBreakMinutes: 0,
    baseWagePaise: 80000,
    overtimeWagePaise: 15000,
    allowancePaise: 0,
    grossEarnedPaise: 95000,
    netPayablePaise: 95000,
    status: TimesheetStatus.FINALIZED,
    version: 1,
    createdAt: '2026-11-27T08:00:00Z',
    updatedAt: '2026-11-27T17:00:00Z',
  };

  // 1. Prepare payroll batch record
  const prepRes = PayrollPreparationService.preparePayroll(
    mockFinalizedTimesheet,
    'idem_prep_batch_2026_w48_01'
  );

  assert.equal(prepRes.success, true);
  assert.ok(prepRes.record);
  assert.equal(prepRes.record.netPayablePaise, 95000);
  assert.equal(prepRes.record.isLocked, true);

  // 2. Idempotent call returns existing record without duplicating
  const duplicateCall = PayrollPreparationService.preparePayroll(
    mockFinalizedTimesheet,
    'idem_prep_batch_2026_w48_01'
  );
  assert.equal(duplicateCall.success, true);
  assert.equal(duplicateCall.record.id, prepRes.record.id);

  // 3. Reject non-finalized timesheet
  const draftTimesheet = {
    ...mockFinalizedTimesheet,
    id: 'ts_draft_111',
    status: TimesheetStatus.DRAFT,
  };

  const rejectRes = PayrollPreparationService.preparePayroll(
    draftTimesheet,
    'idem_prep_batch_draft_01'
  );
  assert.equal(rejectRes.success, false);
  assert.match(rejectRes.error || '', /Timesheet must be APPROVED or FINALIZED/);
});
