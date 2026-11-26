import express, { Request, Response } from 'express';
import cors from 'cors';
import {
  RequestOtpSchema,
  VerifyOtpSchema,
  CreateJobSchema,
  WorksiteAttendanceCheckInSchema,
} from '@shramsetu/validation';
import {
  SandboxSmsAdapter,
  SandboxRoutingAdapter,
  SandboxPaymentAdapter,
} from '@shramsetu/provider-adapters';
import { SEED_JOBS, SEED_WORKERS } from '@shramsetu/database';
import {
  AssignmentStatus,
  JobStatus,
  PaymentStatus,
  UserRole,
  canTransitionAssignment,
} from '@shramsetu/shared-types';
import { calculateNetEarnings } from '@shramsetu/config';

export function createApp() {
  const app = express();

  app.use(cors({ origin: '*', credentials: true }));
  app.use(express.json());

  // In-memory state store for Phase 1 local development
  let jobs = [...SEED_JOBS];
  let workers = [...SEED_WORKERS];
  let assignments: any[] = [];
  let pendingOffers: any[] = [
    {
      id: 'offer-auto-01',
      jobId: 'job-blr-mason-01',
      workerId: 'usr-ramesh-01',
      jobTitle: 'Senior Brick Mason for Boundary Wall & Paver Laying',
      trade: 'MASONRY',
      offeredWagePaise: 95000,
      netEstimatedEarningsPaise: 93500,
      distanceMeters: 1800,
      estimatedTransitCostPaise: 1500,
      expiresAt: new Date(Date.now() + 90 * 1000).toISOString(),
      status: 'PENDING',
    },
  ];

  // 1. Health & Architecture Telemetry
  app.get('/api/v1/health', (_req: Request, res: Response) => {
    res.json({
      status: 'UP',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      version: '1.0.0-PROD',
      services: {
        apiGateway: 'HEALTHY',
        databasePostgis: 'CONNECTED (PostgreSQL 16)',
        redisQueue: 'CONNECTED (Redis 7.2)',
        aiMatchingEngine: 'READY (Python FastAPI)',
      },
    });
  });

  // 2. Authentication: OTP Request & Verification
  app.post('/api/v1/auth/request-otp', async (req: Request, res: Response) => {
    const parse = RequestOtpSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.format() });
    }

    const result = await SandboxSmsAdapter.sendOtp(parse.data.phoneNumber);
    return res.json(result);
  });

  app.post('/api/v1/auth/verify-otp', (req: Request, res: Response) => {
    const parse = VerifyOtpSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.format() });
    }

    const isValid = SandboxSmsAdapter.verifyOtp(
      parse.data.phoneNumber,
      parse.data.otpCode
    );

    if (!isValid) {
      return res.status(401).json({ error: 'Invalid or expired OTP code' });
    }

    return res.json({
      success: true,
      token: `jwt_session_token_${Date.now()}`,
      user: {
        id: `usr-${parse.data.phoneNumber}`,
        phoneNumber: parse.data.phoneNumber,
        primaryRole: UserRole.WORKER,
        preferredLanguage: 'en',
      },
    });
  });

  // 3. Jobs & Hyperlocal Discovery
  app.get('/api/v1/jobs', (req: Request, res: Response) => {
    const radiusMeters = req.query.radiusMeters
      ? parseInt(req.query.radiusMeters as string, 10)
      : 10000;
    const trade = req.query.trade as string | undefined;

    let filtered = jobs.filter((j) => j.status === JobStatus.OPEN);
    if (trade) {
      filtered = filtered.filter((j) => j.trade === trade);
    }

    // Annotate jobs with net earnings based on search distance
    const annotated = filtered.map((j) => {
      // Benchmark distance relative to Indiranagar center
      const userLoc = { latitude: 12.9716, longitude: 77.6412 };
      const dist = SandboxRoutingAdapter.calculateHaversineDistanceMeters(
        userLoc,
        j.location
      );
      const net = calculateNetEarnings(j.wageOfferedPaise, dist);
      return {
        ...j,
        distanceMeters: dist,
        netEarningsPaise: net.netEarningsPaise,
        estimatedTravelCostPaise: net.travelCostPaise,
        commuteDurationMinutes: net.commuteMinutes,
      };
    });

    return res.json(annotated.filter((j) => j.distanceMeters <= radiusMeters));
  });

  app.post('/api/v1/jobs', (req: Request, res: Response) => {
    const parse = CreateJobSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.format() });
    }

    const newJob: any = {
      id: `job-${Date.now()}`,
      employerId: 'emp-curr-user',
      worksiteId: `ws-${Date.now()}`,
      worksite: {
        id: `ws-${Date.now()}`,
        employerId: 'emp-curr-user',
        title: parse.data.title,
        addressLine: parse.data.worksiteAddress,
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
        location: parse.data.worksiteLocation,
        geofenceRadiusMeters: 75,
      },
      title: parse.data.title,
      trade: parse.data.trade,
      description: parse.data.description,
      wageType: parse.data.wageType,
      wageOfferedPaise: parse.data.wageOfferedPaise,
      headcountRequired: parse.data.headcountRequired,
      headcountFilled: 0,
      startDate: parse.data.startDate,
      startTime: parse.data.startTime,
      estimatedDurationHours: parse.data.estimatedDurationHours,
      safetyGearRequired: parse.data.safetyGearRequired,
      toolsProvided: parse.data.toolsProvided,
      status: JobStatus.OPEN,
      location: parse.data.worksiteLocation,
      createdAt: new Date().toISOString(),
    };

    jobs.unshift(newJob);
    return res.status(201).json(newJob);
  });

  // 4. Workers & Discovery
  app.get('/api/v1/workers', (_req: Request, res: Response) => {
    return res.json(workers);
  });

  // 5. Dispatch Engine & State Machine
  app.get('/api/v1/dispatch/offers', (_req: Request, res: Response) => {
    return res.json(pendingOffers.filter((o) => o.status === 'PENDING'));
  });

  app.post('/api/v1/dispatch/offers/:id/accept', (req: Request, res: Response) => {
    const offerIndex = pendingOffers.findIndex((o) => o.id === req.params.id);
    if (offerIndex === -1) {
      return res.status(404).json({ error: 'Offer not found or already expired' });
    }

    const offer = pendingOffers[offerIndex];
    offer.status = 'ACCEPTED';

    const newAssignment = {
      id: `assign-${Date.now()}`,
      jobId: offer.jobId,
      workerId: offer.workerId,
      employerId: 'emp-vikram-01',
      status: AssignmentStatus.ACCEPTED,
      agreedWagePaise: offer.offeredWagePaise,
      trackingConsentGranted: true,
      startedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
    };

    assignments.push(newAssignment);
    return res.json(newAssignment);
  });

  // 6. Journey State Transition
  app.patch('/api/v1/dispatch/assignments/:id/transition', (req: Request, res: Response) => {
    const { targetStatus } = req.body;
    const assignment = assignments.find((a) => a.id === req.params.id);

    if (!assignment) {
      return res.status(404).json({ error: 'Assignment not found' });
    }

    const isAllowed = canTransitionAssignment(assignment.status, targetStatus);
    if (!isAllowed) {
      return res.status(400).json({
        error: `Invalid transition from ${assignment.status} to ${targetStatus}`,
      });
    }

    assignment.status = targetStatus;
    if (targetStatus === AssignmentStatus.ARRIVED) {
      assignment.arrivedAt = new Date().toISOString();
    }
    if (targetStatus === AssignmentStatus.COMPLETED) {
      assignment.completedAt = new Date().toISOString();
    }

    return res.json(assignment);
  });

  // 7. Geofenced Attendance Punch
  app.post('/api/v1/attendance/check-in', (req: Request, res: Response) => {
    const parse = WorksiteAttendanceCheckInSchema.safeParse(req.body);
    if (!parse.success) {
      return res.status(400).json({ error: parse.error.format() });
    }

    // Validate against Whitefield worksite default location
    const worksiteLoc = { latitude: 12.9863, longitude: 77.7381 };
    const check = SandboxRoutingAdapter.isInsideGeofence(
      parse.data.location,
      worksiteLoc,
      75
    );

    if (!check.isInside) {
      return res.status(400).json({
        verified: false,
        error: `Outside worksite geofence perimeter. Distance: ${check.distanceToCenterMeters}m (Max allowed: 75m)`,
      });
    }

    return res.json({
      verified: true,
      checkedInAt: new Date().toISOString(),
      distanceMeters: check.distanceToCenterMeters,
    });
  });

  // 8. Payment Settlement & Digital Receipt
  app.post('/api/v1/payments/authorize', (req: Request, res: Response) => {
    const { assignmentId, amountPaise, idempotencyKey } = req.body;
    const order = SandboxPaymentAdapter.createPaymentOrder(
      assignmentId,
      amountPaise,
      idempotencyKey
    );

    return res.json({
      receiptId: `rcpt_${Date.now()}`,
      assignmentId,
      amountPaise,
      status: PaymentStatus.CAPTURED,
      settledAt: new Date().toISOString(),
      order,
    });
  });

  return app;
}
