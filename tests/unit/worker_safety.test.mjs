import test from 'node:test';
import assert from 'node:assert/strict';
import {
  EmergencySosService,
  WorksiteSafetyService,
  IncidentReportingAndProtectionService,
  DigitalTrustAndFraudPreventionService,
} from '../../packages/provider-adapters/src/index.ts';
import {
  EmergencySosStatus,
  HazardSeverity,
  IncidentReportCategory,
  EmployerVerificationStatus,
} from '../../packages/shared-types/src/index.ts';

test('SAFE-001: Emergency SOS Activation & Idempotency Key Deduplication', () => {
  const payload = {
    workerId: 'usr_worker_test_01',
    workerName: 'Ramesh Patel',
    assignmentId: 'asgn_site_101',
    worksiteId: 'ws_metro_01',
    latitude: 12.9716,
    longitude: 77.5946,
    accuracyMeters: 10,
    idempotencyKey: 'idemp_sos_test_001',
  };

  const incident1 = EmergencySosService.activateEmergencySos(payload);
  assert.ok(incident1.id.startsWith('sos_'), 'Incident ID must have prefix sos_');
  assert.equal(incident1.workerId, 'usr_worker_test_01');
  assert.equal(incident1.status, EmergencySosStatus.ACTIVATED);
  assert.ok(incident1.sharingToken.startsWith('sos_tok_'), 'Location sharing token must start with sos_tok_');
  assert.equal(incident1.activationCoordinates?.latitude, 12.9716);
  assert.equal(incident1.timelineEvents.length >= 3, true);

  // Idempotency check: repeat activation with same key
  const incident2 = EmergencySosService.activateEmergencySos(payload);
  assert.equal(incident2.id, incident1.id, 'Idempotent calls must return identical incident record without duplicate generation');
});

test('SAFE-002: Emergency Contact Alerting & Contact Acknowledgment', () => {
  const contact = EmergencySosService.registerEmergencyContact({
    workerId: 'usr_worker_ack_01',
    contactName: 'Suresh Kumar',
    relationship: 'Brother',
    phoneNumber: '+919876543210',
    preferredLanguage: 'hi',
    priorityOrder: 1,
  });
  assert.ok(contact.id.startsWith('cnt_'), 'Contact ID must have prefix cnt_');
  assert.equal(contact.contactName, 'Suresh Kumar');
  assert.equal(contact.isConfirmed, true);

  const contactsList = EmergencySosService.listEmergencyContacts('usr_worker_ack_01');
  assert.equal(contactsList.length >= 1, true);

  const incident = EmergencySosService.activateEmergencySos({
    workerId: 'usr_worker_ack_01',
    workerName: 'Suresh Kumar',
    latitude: 12.9352,
    longitude: 77.6245,
    accuracyMeters: 15,
    idempotencyKey: 'idemp_sos_ack_001',
  });

  const acknowledged = EmergencySosService.acknowledgeContact(incident.id, contact.id);
  assert.equal(acknowledged.status, EmergencySosStatus.CONTACT_ACKNOWLEDGED);
  assert.equal(acknowledged.contactsAcknowledgedCount, 1);
  assert.ok(acknowledged.timelineEvents.some(e => e.event === 'CONTACT_ACKNOWLEDGED'));
});

test('SAFE-003: Time-Limited Cryptographic Location Sharing & Revocation Safety', () => {
  const incident = EmergencySosService.activateEmergencySos({
    workerId: 'usr_worker_rev_01',
    workerName: 'Ravi Verma',
    latitude: 13.0827,
    longitude: 80.2707,
    accuracyMeters: 8,
    idempotencyKey: 'idemp_sos_rev_001',
  });

  assert.equal(incident.isSharingRevoked, false);
  assert.ok(incident.sharingToken.startsWith('sos_tok_'));
  assert.ok(new Date(incident.sharingExpiresAt).getTime() > Date.now());

  // Revoke location sharing by worker
  const revoked = EmergencySosService.revokeLocationSharing(incident.id, 'usr_worker_rev_01');
  assert.equal(revoked.isSharingRevoked, true);

  // Unauthorized revocation attempt should fail
  assert.throws(() => {
    EmergencySosService.revokeLocationSharing(incident.id, 'usr_malicious_attacker');
  }, /Unauthorized/);
});

test('SAFE-004: Worksite Hazard Reporting & Supervisor Corrective Action Resolution', () => {
  const hazard = WorksiteSafetyService.reportHazard({
    worksiteId: 'ws_metro_site_12',
    reporterUserId: 'usr_worker_haz_01',
    isConfidential: false,
    hazardType: 'ELECTRICAL_HAZARD',
    severity: HazardSeverity.HIGH,
    description: 'Live wire hanging loose near excavation zone B, water accumulation presents electrocution risk',
    voiceNoteUrl: 'https://storage.kaamsetu.in/audio/hazard_voice_01.m4a',
    photoEvidenceUrls: ['https://storage.kaamsetu.in/photos/hazard_electrical_01.jpg'],
  });

  assert.ok(hazard.id.startsWith('haz_'), 'Hazard ID must start with haz_');
  assert.equal(hazard.severity, HazardSeverity.HIGH);
  assert.equal(hazard.isResolved, false);

  const resolved = WorksiteSafetyService.resolveHazard(
    hazard.id,
    'usr_supervisor_metro_01',
    'Main breaker isolated, wire replaced and enclosed in conduit'
  );
  assert.equal(resolved.isResolved, true);
  assert.ok(resolved.resolvedAt !== undefined);
  assert.equal(resolved.resolvedByUserId, 'usr_supervisor_metro_01');
  assert.equal(resolved.correctiveAction, 'Main breaker isolated, wire replaced and enclosed in conduit');
});

test('SAFE-005: Pre-Shift Safety Checklist Submission & Compliance Verification', () => {
  const checklist = WorksiteSafetyService.submitSafetyChecklist({
    assignmentId: 'asgn_shift_09182',
    workerId: 'usr_worker_chk_01',
    worksiteId: 'ws_metro_01',
    checklistVersion: 1,
    itemsAcknowledged: [
      { itemKey: 'ppe_helmet', confirmed: true },
      { itemKey: 'ppe_boots', confirmed: true },
      { itemKey: 'ppe_harness', confirmed: true },
      { itemKey: 'ppe_gloves', confirmed: true },
    ],
    allPpeAvailable: true,
    notes: 'All personal protective equipment inspected and verified operational',
  });

  assert.ok(checklist.id.startsWith('chk_'));
  assert.equal(checklist.allPpeAvailable, true);
  assert.equal(checklist.checklistVersion, 1);
  assert.equal(checklist.itemsAcknowledged.length, 4);
});

test('SAFE-006: Confidential Incident Reporting & SHA-256 Evidence Integrity Hashing', () => {
  const report = IncidentReportingAndProtectionService.submitIncident({
    reporterUserId: 'usr_confidential_worker_01',
    isConfidential: true,
    category: IncidentReportCategory.WAGE_EXPLOITATION,
    subject: 'Illegal wage deduction and overtime withholding',
    description: 'Contractor withheld 5 days of overtime pay and threatened blacklisting if reported.',
    assignmentId: 'asgn_shift_09182',
    evidenceUrls: ['https://storage.kaamsetu.in/evidence/contractor_threat_chat.png'],
  });

  assert.ok(report.id.startsWith('inc_'));
  assert.ok(report.caseNumber.startsWith('KS-CASE-'));
  assert.equal(report.isConfidential, true);
  assert.equal(report.evidenceSha256Hashes.length, 1);
  assert.ok(report.evidenceSha256Hashes[0].length === 64, 'Evidence hash must be 64-char hex SHA-256');

  // Reporter can view report
  const reporterView = IncidentReportingAndProtectionService.getIncident(
    report.id,
    'usr_confidential_worker_01',
    false
  );
  assert.ok(reporterView !== null);
  assert.equal(reporterView.reporterUserId, 'usr_confidential_worker_01');

  // Safety officer/moderator can view report
  const moderatorView = IncidentReportingAndProtectionService.getIncident(
    report.id,
    'usr_safety_officer_99',
    true
  );
  assert.ok(moderatorView !== null);

  // Unauthorized user cannot view confidential report
  assert.throws(() => {
    IncidentReportingAndProtectionService.getIncident(
      report.id,
      'usr_employer_bad_01',
      false
    );
  }, /Access Denied/);
});

test('SAFE-007: Employer Trust Scoring & Job Posting Fraud Detection', () => {
  // 1. Legitimate employer scoring
  const verifiedIndicator = DigitalTrustAndFraudPreventionService.computeEmployerTrust({
    employerId: 'org_lt_metro_01',
    completedAssignmentsCount: 25,
    onTimePaymentRatePct: 99,
    safetyIncidentCount: 0,
    wageDisputeCount: 0,
    isVerified: true,
  });
  assert.ok(verifiedIndicator.trustScore >= 80, 'Reputable employer with high fulfillment should score >= 80');
  assert.equal(verifiedIndicator.trustTier, 'PREMIUM');
  assert.equal(verifiedIndicator.verificationStatus, EmployerVerificationStatus.VERIFIED);

  // 2. High risk / dispute-heavy employer scoring
  const riskyIndicator = DigitalTrustAndFraudPreventionService.computeEmployerTrust({
    employerId: 'org_unknown_risky_01',
    completedAssignmentsCount: 2,
    onTimePaymentRatePct: 60,
    safetyIncidentCount: 2,
    wageDisputeCount: 3,
    isVerified: false,
  });
  assert.ok(riskyIndicator.trustScore <= 50, 'Unverified employer with safety incidents must have score <= 50');
  assert.equal(riskyIndicator.trustTier, 'UNVERIFIED');

  // 3. Job posting fraud detection: Scam advance fee attempt
  const scamFraudCheck = DigitalTrustAndFraudPreventionService.detectJobPostingFraud(
    'Super High Pay Warehouse Worker Urgent',
    'Earn 5000 Rs per day guaranteed! Security deposit required 500 Rs before joining.',
    500000
  );
  assert.equal(scamFraudCheck.isSuspicious, true);
  assert.ok(scamFraudCheck.flags.includes('ADVANCE_FEE_SCAM_PROMPT'));

  // 4. Job posting fraud detection: Clean job posting
  const cleanFraudCheck = DigitalTrustAndFraudPreventionService.detectJobPostingFraud(
    'Certified Welder for Metro Rail Project',
    'Looking for structural welders for 6-month metro expansion project in Bengaluru. Daily meal and safety PPE provided.',
    95000
  );
  assert.equal(cleanFraudCheck.isSuspicious, false);
  assert.equal(cleanFraudCheck.flags.length, 0);
});
