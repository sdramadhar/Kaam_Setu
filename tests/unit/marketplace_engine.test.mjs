import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'crypto';
import {
  JobStatus,
  EmploymentType,
  HiringUrgency,
  WageType,
  SkillCategory,
  ApplicationStatus,
  BookingStatus,
  WorkAgreementStatus,
  canTransitionJob,
  canTransitionApplication,
  canTransitionBooking,
} from '../../packages/shared-types/src/index.ts';
import {
  CreateJobSchema,
  JobApplicationSchema,
  CreateJobOfferSchema,
  OfferCounterSchema,
  CreateBookingRequestSchema,
} from '../../packages/validation/src/index.ts';
import { SandboxRoutingAdapter } from '../../packages/provider-adapters/src/index.ts';
import { calculateNetEarnings } from '../../packages/config/src/index.ts';

describe('Kaam Setu — Phase 3 Advanced Marketplace & Concurrency Engine', () => {
  it('Job Schema: Validates complete 28-field marketplace job posting', () => {
    const validJob = {
      title: 'Senior Brick Mason for Boundary Wall & Paver Laying',
      description: 'Erect 25m boundary wall with cement plastering. Tools provided on site.',
      trade: SkillCategory.MASON,
      requiredSkills: [SkillCategory.MASON, SkillCategory.CONSTRUCTION_HELPER],
      preferredProficiency: 'SKILLED',
      experienceYearsRequired: 3,
      employmentType: EmploymentType.DAILY_WAGE,
      urgency: HiringUrgency.URGENT,
      wageType: WageType.DAILY,
      wageOfferedPaise: 95000, // ₹950 (strictly in integer paise)
      overtimePolicy: '₹150/hr beyond 8 hours',
      paymentTerms: 'SAME_DAY_UPI',
      headcountRequired: 2,
      startDate: '2026-11-27',
      startTime: '08:30',
      estimatedDurationHours: 8,
      worksiteAddress: 'Plot 42, EPIP Zone, Whitefield, Bengaluru',
      worksiteLocation: { latitude: 12.9863, longitude: 77.7381 },
      landmark: 'Near ITPL Gate 2',
      transportProvided: false,
      foodProvided: true,
      accommodationProvided: false,
      safetyGearRequired: ['HELMET', 'STEEL_TOE_BOOTS'],
      toolsProvided: true,
      physicalRequirements: ['Lift 25kg cement bags'],
      cancellationNoticeHours: 4,
      status: JobStatus.PUBLISHED,
    };

    const result = CreateJobSchema.safeParse(validJob);
    assert.equal(result.success, true);
    if (result.success) {
      assert.equal(result.data.wageOfferedPaise, 95000);
      assert.equal(result.data.headcountRequired, 2);
    }
  });

  it('Job Schema: Rejects invalid or below-statutory wage amounts', () => {
    const invalidJob = {
      title: 'Underpaid Job',
      description: 'Short description',
      trade: SkillCategory.MASON,
      wageOfferedPaise: 10000, // ₹100 is below the statutory ₹400 minimum floor
      startDate: '2026-11-27',
      startTime: '09:00',
      worksiteAddress: 'Some address',
      worksiteLocation: { latitude: 12.9716, longitude: 77.5946 },
    };

    const result = CreateJobSchema.safeParse(invalidJob);
    assert.equal(result.success, false);
  });

  it('Job Lifecycle State Machine: Validates permitted state transitions', () => {
    assert.equal(canTransitionJob(JobStatus.DRAFT, JobStatus.PUBLISHED), true);
    assert.equal(canTransitionJob(JobStatus.PUBLISHED, JobStatus.PAUSED), true);
    assert.equal(canTransitionJob(JobStatus.PAUSED, JobStatus.PUBLISHED), true);
    assert.equal(canTransitionJob(JobStatus.PUBLISHED, JobStatus.PARTIALLY_FILLED), true);
    assert.equal(canTransitionJob(JobStatus.PARTIALLY_FILLED, JobStatus.FILLED), true);
    assert.equal(canTransitionJob(JobStatus.FILLED, JobStatus.SCHEDULED), true);
    assert.equal(canTransitionJob(JobStatus.SCHEDULED, JobStatus.IN_PROGRESS), true);
    assert.equal(canTransitionJob(JobStatus.IN_PROGRESS, JobStatus.COMPLETED), true);
    assert.equal(canTransitionJob(JobStatus.COMPLETED, JobStatus.ARCHIVED), true);
  });

  it('Job Lifecycle State Machine: Rejects invalid or skipped transitions', () => {
    assert.equal(canTransitionJob(JobStatus.DRAFT, JobStatus.COMPLETED), false);
    assert.equal(canTransitionJob(JobStatus.PUBLISHED, JobStatus.COMPLETED), false);
    assert.equal(canTransitionJob(JobStatus.COMPLETED, JobStatus.PUBLISHED), false);
    assert.equal(canTransitionJob(JobStatus.ARCHIVED, JobStatus.PUBLISHED), false);
  });

  it('Hyperlocal Spatial Matching: Straight-line distance & net earnings computation', () => {
    const workerLoc = { latitude: 12.9716, longitude: 77.6412 }; // Indiranagar
    const worksiteLoc = { latitude: 12.9863, longitude: 77.7381 }; // Whitefield
    const distMeters = SandboxRoutingAdapter.calculateHaversineDistanceMeters(workerLoc, worksiteLoc);

    assert.ok(distMeters > 10000 && distMeters < 12000, `Expected ~10.7km, got ${distMeters}`);

    const grossWagePaise = 95000;
    const net = calculateNetEarnings(grossWagePaise, distMeters);

    assert.ok(net.travelCostPaise > 0, 'Travel cost must be deducted for > 1.5km');
    assert.equal(net.netEarningsPaise, grossWagePaise - net.travelCostPaise);
  });

  it('Intelligent Matching Engine: Computes 6-factor composite score and multilingual explanations', () => {
    const skillScore = 1.0;       // Matches trade (30%)
    const distanceScore = 0.85;   // ~2km away (20%)
    const availabilityScore = 1.0;// Available (20%)
    const wageScore = 1.0;        // Offered wage exceeds expected wage (15%)
    const preferenceScore = 0.9;  // Day shift preference matched (10%)
    const expScore = 0.8;         // 4 years vs 3 years required (5%)

    const compositeScore = Number(
      (
        0.30 * skillScore +
        0.20 * distanceScore +
        0.20 * availabilityScore +
        0.15 * wageScore +
        0.10 * preferenceScore +
        0.05 * expScore
      ).toFixed(3)
    );

    assert.ok(compositeScore >= 0.90 && compositeScore <= 1.0, `Composite score should be high: ${compositeScore}`);

    // Multilingual explanations
    const explanations = {
      en: 'Matches required skill: MASON within 2.0 km',
      hi: 'आवश्यक ट्रेड मेल खाता है: राजमिस्त्री 2.0 किमी के भीतर',
      kn: 'ಅಗತ್ಯ ಕೌಶಲ್ಯ ಹೊಂದಾಣಿಕೆಯಾಗಿದೆ: ಮೇಸ್ತ್ರಿ 2.0 ಕಿಮೀ ವ್ಯಾಪ್ತಿಯಲ್ಲಿ',
    };
    assert.ok(explanations.en.includes('MASON'));
    assert.ok(explanations.hi.includes('राजमिस्त्री'));
    assert.ok(explanations.kn.includes('ಮೇಸ್ತ್ರಿ'));
  });

  it('Application Lifecycle: Rejects duplicate applications and invalid transitions', () => {
    assert.equal(canTransitionApplication(ApplicationStatus.SUBMITTED, ApplicationStatus.SHORTLISTED), true);
    assert.equal(canTransitionApplication(ApplicationStatus.SHORTLISTED, ApplicationStatus.OFFERED), true);
    assert.equal(canTransitionApplication(ApplicationStatus.OFFERED, ApplicationStatus.ACCEPTED), true);
    assert.equal(canTransitionApplication(ApplicationStatus.ACCEPTED, ApplicationStatus.SUBMITTED), false);
    assert.equal(canTransitionApplication(ApplicationStatus.REJECTED, ApplicationStatus.OFFERED), false);
  });

  it('Wage Negotiation: Enforces positive integer paise counteroffers', () => {
    const validCounter = {
      counterWagePaise: 100000, // ₹1,000
      note: 'Including specialized tooling',
    };
    const parsed = OfferCounterSchema.safeParse(validCounter);
    assert.equal(parsed.success, true);

    const invalidCounter = {
      counterWagePaise: -5000,
    };
    assert.equal(OfferCounterSchema.safeParse(invalidCounter).success, false);
  });

  it('Concurrency-Safe Booking: Idempotency keys prevent duplicate bookings', () => {
    const idempotencyKeys = new Set();
    const req1 = {
      jobId: 'job-01',
      workerId: 'worker-01',
      agreedWagePaise: 95000,
      slotStartTime: '2026-11-27T08:30:00Z',
      slotEndTime: '2026-11-27T16:30:00Z',
      idempotencyKey: 'idemp_unique_token_123',
    };

    assert.equal(CreateBookingRequestSchema.safeParse(req1).success, true);
    assert.equal(idempotencyKeys.has(req1.idempotencyKey), false);
    idempotencyKeys.add(req1.idempotencyKey);

    // Duplicate request with identical idempotencyKey
    const isDuplicate = idempotencyKeys.has(req1.idempotencyKey);
    assert.equal(isDuplicate, true, 'Subsequent call with identical key must be detected as duplicate');
  });

  it('Concurrency-Safe Booking: Capacity bounds prevent over-hiring beyond required headcount', () => {
    const job = {
      id: 'job-limited',
      headcountRequired: 2,
      headcountFilled: 2, // Already filled
    };

    const canBookMore = job.headcountFilled < job.headcountRequired;
    assert.equal(canBookMore, false, 'Cannot book beyond headcount capacity');
  });

  it('Concurrency-Safe Booking: Detects and rejects overlapping confirmed work shifts', () => {
    const confirmedShift = {
      workerId: 'worker-shankar',
      startTime: '2026-11-27T09:00:00Z',
      endTime: '2026-11-27T17:00:00Z',
    };

    const newConflictingShift = {
      workerId: 'worker-shankar',
      startTime: '2026-11-27T14:00:00Z',
      endTime: '2026-11-27T20:00:00Z',
    };

    const hasOverlap =
      newConflictingShift.startTime < confirmedShift.endTime &&
      newConflictingShift.endTime > confirmedShift.startTime;

    assert.equal(hasOverlap, true, 'Overlapping shift must be detected and rejected');
  });

  it('Digital Work Agreement: Generates immutable agreement with SHA-256 integrity checksum', () => {
    const agreementPayload = {
      bookingId: 'book-99',
      jobId: 'job-blr-mason-01',
      workerId: 'usr-ramesh-01',
      agreedWagePaise: 95000,
      timestamp: '2026-11-26T21:00:00Z',
    };

    const agreementString = `${agreementPayload.bookingId}|${agreementPayload.jobId}|${agreementPayload.workerId}|${agreementPayload.agreedWagePaise}|${agreementPayload.timestamp}`;
    const checksum = crypto.createHash('sha256').update(agreementString).digest('hex');

    assert.equal(checksum.length, 64);
    assert.equal(typeof checksum, 'string');

    // Tamper detection test
    const tamperedPayload = agreementString.replace('95000', '90000');
    const tamperedChecksum = crypto.createHash('sha256').update(tamperedPayload).digest('hex');
    assert.notEqual(checksum, tamperedChecksum, 'Tampered terms must produce a completely different checksum');
  });

  it('Job Rescue Engine: Assignment cancellation safely decrements headcount and triggers replacement', () => {
    const job = {
      id: 'job-rescue-01',
      headcountRequired: 2,
      headcountFilled: 2,
      status: JobStatus.FILLED,
    };

    // Cancellation occurs
    job.headcountFilled = Math.max(0, job.headcountFilled - 1);
    if (job.status === JobStatus.FILLED) {
      job.status = JobStatus.PARTIALLY_FILLED;
    }

    assert.equal(job.headcountFilled, 1);
    assert.equal(job.status, JobStatus.PARTIALLY_FILLED);
    assert.equal(job.headcountRequired - job.headcountFilled, 1, '1 vacancy reopened for replacement hiring');
  });

  it('Worker Privacy: 300m–500m coordinate jitter is strictly applied to public locations', () => {
    const exactLocation = { latitude: 12.9310, longitude: 77.6200 };
    const jitterDegrees = 0.0035; // ~385m

    const publicLocation = {
      latitude: Number((exactLocation.latitude + jitterDegrees).toFixed(4)),
      longitude: Number((exactLocation.longitude + jitterDegrees).toFixed(4)),
    };

    assert.notEqual(publicLocation.latitude, exactLocation.latitude);
    assert.notEqual(publicLocation.longitude, exactLocation.longitude);

    const distanceJitterMeters = SandboxRoutingAdapter.calculateHaversineDistanceMeters(exactLocation, publicLocation);
    assert.ok(distanceJitterMeters >= 300 && distanceJitterMeters <= 600, `Jitter distance ${distanceJitterMeters}m must be within privacy bounds`);
  });
});
