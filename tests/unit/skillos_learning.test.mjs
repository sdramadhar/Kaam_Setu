import test from 'node:test';
import assert from 'node:assert/strict';
import {
  SkillTaxonomyService,
  SkillPassportService,
  KaamSetuLearnService,
  TrainingAndApprenticeshipService,
  WelfareAndCommunityService,
} from '../../packages/provider-adapters/src/index.ts';

test('SKL-001: Hierarchical & Multilingual Skill Taxonomy Registry', () => {
  const item = SkillTaxonomyService.getTaxonomyItem('tax_masonry_01');
  assert.ok(item !== null, 'Taxonomy item must exist');
  assert.equal(item.trade, 'MASON');
  assert.equal(item.multilingualLabels.hi, 'ईंट की चिनाई और गारा मिश्रण');
  assert.equal(item.multilingualLabels.kn, 'ಇಟ್ಟಿಗೆ ಜೋಡಣೆ ಮತ್ತು ಗಾರೆ ಮಿಶ್ರಣ');
  assert.ok(item.safetyRequirements.includes('Safety Helmet'));

  const welderSkills = SkillTaxonomyService.listTaxonomyByTrade('WELDER');
  assert.ok(welderSkills.length >= 1);
  assert.equal(welderSkills[0].trade, 'WELDER');
});

test('SKL-002: Worker Skill Profile & Assessor Attestation', () => {
  const workerId = 'usr_test_worker_skl_01';
  const skill = SkillTaxonomyService.addWorkerSkill({
    workerId,
    skillId: 'tax_masonry_01',
    skillName: 'Bricklaying & Mortar Mixing',
    competencyLevel: 'INTERMEDIATE',
    yearsExperience: 4.5,
    evidenceUrls: ['https://storage.kaamsetu.in/evidence/masonry_sample.jpg'],
  });

  assert.ok(skill.id.startsWith('wsk_'));
  assert.equal(skill.isSelfDeclared, true);
  assert.equal(skill.verificationMethod, 'SELF_DECLARED');

  const verified = SkillTaxonomyService.verifyWorkerSkill(
    workerId,
    skill.id,
    'assessor_blr_central_01'
  );
  assert.equal(verified.isSelfDeclared, false);
  assert.equal(verified.verificationMethod, 'PLATFORM_ASSESSED');
  assert.equal(verified.attestedByEntityId, 'assessor_blr_central_01');
  assert.ok(verified.verifiedAt !== undefined);
});

test('SKL-003: Portable Digital Skill Passport & QR Token Verification', () => {
  const workerId = 'usr_test_worker_psp_01';
  SkillTaxonomyService.addWorkerSkill({
    workerId,
    skillId: 'tax_welder_01',
    skillName: 'Arc & Gas Welding',
    competencyLevel: 'ADVANCED',
    yearsExperience: 6,
  });

  const passport = SkillPassportService.getOrCreatePassport({
    workerId,
    fullName: 'Mohammad Rafiq',
    primaryTrade: 'WELDER',
  });

  assert.ok(passport.passportId.startsWith('psp_'));
  assert.ok(passport.shareToken.startsWith('sk_tok_'));
  assert.equal(passport.isSharingRevoked, false);
  assert.equal(passport.sha256Fingerprint.length, 64);

  // External QR verification
  const verificationView = SkillPassportService.verifyPassportByToken(passport.shareToken);
  assert.equal(verificationView.workerName, 'Mohammad Rafiq');
  assert.equal(verificationView.primaryTrade, 'WELDER');
  assert.equal(verificationView.isTamperProof, true);

  // Revoke sharing
  const revoked = SkillPassportService.revokeSharing(workerId);
  assert.equal(revoked.isSharingRevoked, true);

  // Subsequent verification must fail
  assert.throws(() => {
    SkillPassportService.verifyPassportByToken(passport.shareToken);
  }, /revoked/);
});

test('SKL-004: KaamSetu Learn Microlearning & Offline Progress Sync', () => {
  const courses = KaamSetuLearnService.listCourses('MASON');
  assert.ok(courses.length >= 1);
  assert.equal(courses[0].tradeCategory, 'MASON');
  assert.equal(courses[0].isMicrolearning, true);

  const enrollment = KaamSetuLearnService.enrollWorker(
    'usr_learn_worker_01',
    courses[0].id,
    'hi'
  );
  assert.ok(enrollment.id.startsWith('enr_'));
  assert.equal(enrollment.preferredLanguage, 'hi');

  // Offline sync event
  const progress = KaamSetuLearnService.syncLessonProgress({
    workerId: 'usr_learn_worker_01',
    courseId: courses[0].id,
    lessonId: 'lsn_rebar_01',
    isCompleted: true,
    scorePercent: 95,
    syncedFromOffline: true,
  });
  assert.equal(progress.syncedFromOffline, true);
  assert.equal(progress.scorePercent, 95);
});

test('SKL-005: Explainable AI Skill Gap Analysis & Career Roadmap', () => {
  const analysis = KaamSetuLearnService.analyzeSkillGaps(
    'usr_gap_worker_01',
    'ELECTRICIAN'
  );
  assert.equal(analysis.targetTrade, 'ELECTRICIAN');
  assert.ok(analysis.missingSkills.length >= 1);
  assert.ok(analysis.recommendedCourses.length >= 1);
  assert.ok(analysis.careerMilestones.length >= 3);
});

test('SKL-006: Training Center Discovery & Apprenticeship Marketplace', () => {
  const centers = TrainingAndApprenticeshipService.discoverCentersNearby();
  assert.ok(centers.length >= 2);
  assert.equal(centers[0].city, 'Bengaluru');
  assert.equal(centers[0].isVerified, true);

  const opps = TrainingAndApprenticeshipService.listApprenticeships('WELDER');
  assert.ok(opps.length >= 1);
  assert.equal(opps[0].stipendPaisePerMonth, 1400000); // ₹14,000/mo

  const initialAvailable = opps[0].positionsAvailable - opps[0].positionsFilled;
  const application = TrainingAndApprenticeshipService.applyForApprenticeship({
    apprenticeshipId: opps[0].id,
    workerId: 'usr_appr_worker_01',
    coverNote: 'Experienced helper seeking certified structural welding apprenticeship',
  });
  assert.ok(application.applicationId.startsWith('appr_app_'));
  assert.equal(application.status, 'SUBMITTED');
  assert.equal(opps[0].positionsAvailable - opps[0].positionsFilled, initialAvailable - 1);
});

test('SKL-007: Government Welfare Directory & Explainable Eligibility Assistant', () => {
  const schemes = WelfareAndCommunityService.listSchemes();
  assert.ok(schemes.length >= 3);
  assert.ok(schemes.some((s) => s.schemeCode === 'ESHRAM_NAT_01'));

  // Eligible worker evaluation
  const eligibleResult = WelfareAndCommunityService.evaluateEligibility({
    schemeId: 'sch_eshram_01',
    workerId: 'usr_welfare_worker_01',
    ageYears: 32,
    occupation: 'MASON',
    hasBocwRegistration: true,
    monthlyIncomePaise: 1800000,
  });
  assert.equal(eligibleResult.isPotentiallyEligible, true);
  assert.ok(eligibleResult.matchedCriteria.length >= 2);

  // Ineligible worker evaluation (underage / ineligible)
  const ineligibleResult = WelfareAndCommunityService.evaluateEligibility({
    schemeId: 'sch_eshram_01',
    workerId: 'usr_welfare_worker_02',
    ageYears: 14,
    occupation: 'HELPER',
    hasBocwRegistration: false,
    monthlyIncomePaise: 1200000,
  });
  assert.equal(ineligibleResult.isPotentiallyEligible, false);
  assert.ok(ineligibleResult.unmetCriteria.length >= 1);
});
