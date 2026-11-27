import test, { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import {
  TravelMode,
  JourneyState,
  TrackingSessionStatus,
  LocationQuality,
  ManeuverType,
  TrafficStatus,
  UserRole,
  canTransitionJourney,
} from '../../packages/shared-types/src/index.ts';
import {
  LocationQualityInspector,
  ProductionRoutingAdapter,
  GeofenceEngine,
  DynamicETAEngine,
  OfflineBreadcrumbBuffer,
  EmergencyLocationSharingService,
  SecureSessionManager,
  SandboxRoutingAdapter,
} from '../../packages/provider-adapters/src/index.ts';
import {
  CalculateRouteSchema,
  StartTrackingSessionSchema,
  LocationTelemetryUpdateSchema,
  EmergencyLocationShareSchema,
  GeocodeQuerySchema,
  ReverseGeocodeQuerySchema,
} from '../../packages/validation/src/index.ts';
import { createApp } from '../../apps/api/src/app.ts';

describe('Kaam Setu — Phase 4 Geospatial Intelligence, Live GPS Tracking & Navigation Engine', () => {
  // Unit Component Tests
  describe('1. GPS Telemetry Quality Assurance & Integrity Guard', () => {
    it('Coordinate Range: Rejects coordinates outside geographic bounds', () => {
      const invalidLat = {
        latitude: 95.1234,
        longitude: 77.6412,
        accuracyMeters: 8,
        recordedAt: new Date().toISOString(),
      };
      const check = LocationQualityInspector.inspectReading(invalidLat);
      assert.equal(check.isValid, false);
      assert.equal(check.quality, LocationQuality.REJECTED_IMPLAUSIBLE);
      assert.match(check.reason, /geographic bounds/i);
    });

    it('Accuracy Degradation: Rejects readings with accuracy exceeding 120m', () => {
      const degraded = {
        latitude: 12.9716,
        longitude: 77.6412,
        accuracyMeters: 145.0,
        recordedAt: new Date().toISOString(),
      };
      const check = LocationQualityInspector.inspectReading(degraded);
      assert.equal(check.isValid, false);
      assert.equal(check.quality, LocationQuality.LOW);
      assert.match(check.reason, /accuracy degraded/i);
    });

    it('Timestamp Freshness: Rejects stale readings older than 180 seconds', () => {
      const staleTime = new Date(Date.now() - 240 * 1000).toISOString();
      const staleReading = {
        latitude: 12.9716,
        longitude: 77.6412,
        accuracyMeters: 10,
        recordedAt: staleTime,
      };
      const check = LocationQualityInspector.inspectReading(staleReading);
      assert.equal(check.isValid, false);
      assert.equal(check.quality, LocationQuality.LOW);
      assert.match(check.reason, /stale/i);
    });

    it('Timestamp Integrity: Rejects future timestamps exceeding 60s clock drift', () => {
      const futureTime = new Date(Date.now() + 120 * 1000).toISOString();
      const futureReading = {
        latitude: 12.9716,
        longitude: 77.6412,
        accuracyMeters: 10,
        recordedAt: futureTime,
      };
      const check = LocationQualityInspector.inspectReading(futureReading);
      assert.equal(check.isValid, false);
      assert.equal(check.quality, LocationQuality.REJECTED_IMPLAUSIBLE);
      assert.match(check.reason, /future/i);
    });

    it('Teleport Jump Detection: Flags and rejects movement exceeding 140 km/h urban limit', () => {
      const t0 = new Date(Date.now() - 10 * 1000).toISOString();
      const t1 = new Date().toISOString();
      const prev = {
        latitude: 12.9716,
        longitude: 77.6412,
        accuracyMeters: 8,
        recordedAt: t0,
      };
      // Moving 5 km in 10 seconds = 1800 km/h (impossible teleport)
      const teleportJump = {
        latitude: 13.0160,
        longitude: 77.6412,
        accuracyMeters: 8,
        recordedAt: t1,
      };
      const check = LocationQualityInspector.inspectReading(teleportJump, prev);
      assert.equal(check.isValid, false);
      assert.equal(check.quality, LocationQuality.REJECTED_IMPLAUSIBLE);
      assert.match(check.reason, /implausible teleport/i);
    });

    it('Valid Urban Telemetry: Admits high quality reading and computes plausible speed', () => {
      const t0 = new Date(Date.now() - 10 * 1000).toISOString();
      const t1 = new Date().toISOString();
      const prev = {
        latitude: 12.9716,
        longitude: 77.6412,
        accuracyMeters: 10,
        recordedAt: t0,
      };
      // Moving 80m in 10s = 8 m/s = ~28.8 km/h (two-wheeler city speed)
      const valid = {
        latitude: 12.9723,
        longitude: 77.6412,
        accuracyMeters: 8,
        recordedAt: t1,
      };
      const check = LocationQualityInspector.inspectReading(valid, prev);
      assert.equal(check.isValid, true);
      assert.equal(check.quality, LocationQuality.HIGH);
      assert.ok(check.speedMpsCalculated > 5 && check.speedMpsCalculated < 15);
    });

    it('Coordinate Smoothing: Smooths jitter using weighted moving average', () => {
      const p1 = { latitude: 12.971600, longitude: 77.641200 };
      const p2 = { latitude: 12.971680, longitude: 77.641280 };
      const smoothed = LocationQualityInspector.smoothCoordinate(p2, p1, 0.75);
      // 0.75 * 12.971680 + 0.25 * 12.971600 = 12.971660
      assert.equal(smoothed.latitude, 12.97166);
      assert.equal(smoothed.longitude, 77.64126);
    });
  });

  describe('2. Multimodal Route Planning & Realistic Navigation Engine', () => {
    const indiranagar = { latitude: 12.9716, longitude: 77.6412 };
    const whitefield = { latitude: 12.9863, longitude: 77.7381 };

    it('Routing Engine: Computes multimodal routes with road circuity factor', () => {
      const walkRoute = ProductionRoutingAdapter.calculateRoute(indiranagar, whitefield, TravelMode.WALKING);
      const bikeRoute = ProductionRoutingAdapter.calculateRoute(indiranagar, whitefield, TravelMode.TWO_WHEELER);

      const haversineDist = SandboxRoutingAdapter.calculateHaversineDistanceMeters(indiranagar, whitefield);
      // Road distance must exceed straight-line distance due to urban circuity (~1.15x - 1.28x)
      assert.ok(walkRoute.distanceMeters > haversineDist);
      assert.ok(bikeRoute.distanceMeters > haversineDist);

      // Walking duration must exceed two-wheeler duration
      assert.ok(walkRoute.durationSeconds > bikeRoute.durationSeconds);
      assert.equal(bikeRoute.trafficStatus, TrafficStatus.NO_TRAFFIC_DATA);
      assert.equal(bikeRoute.provider, 'KAAM_SETU_ROUTING_OSRM_ADAPTER');
    });

    it('Navigation Turn-by-Turn Guidance: Generates valid maneuver sequence', () => {
      const route = ProductionRoutingAdapter.calculateRoute(indiranagar, whitefield, TravelMode.TWO_WHEELER);
      assert.ok(route.steps.length >= 4);
      assert.equal(route.steps[0].maneuver, ManeuverType.DEPART);
      assert.equal(route.steps[route.steps.length - 1].maneuver, ManeuverType.ARRIVE);
      assert.ok(route.polylineCoordinates.length >= 6);
    });

    it('Route Deviation Detection: Accurately identifies off-route worker', () => {
      const route = ProductionRoutingAdapter.calculateRoute(indiranagar, whitefield, TravelMode.TWO_WHEELER);

      // On-route point (origin)
      const onRouteCheck = ProductionRoutingAdapter.isRouteDeviated(indiranagar, route.polylineCoordinates, 85);
      assert.equal(onRouteCheck.isDeviated, false);
      assert.ok(onRouteCheck.minDistanceToRouteMeters <= 5);

      // Off-route point 400m away
      const offRoute = { latitude: 12.9750, longitude: 77.6412 };
      const offRouteCheck = ProductionRoutingAdapter.isRouteDeviated(offRoute, route.polylineCoordinates, 85);
      assert.equal(offRouteCheck.isDeviated, true);
      assert.ok(offRouteCheck.minDistanceToRouteMeters > 85);
    });
  });

  describe('3. Geofence Arrival & Hysteresis Engine', () => {
    const worksiteLoc = { latitude: 12.9863, longitude: 77.7381 };

    it('Geofence Verification: Admits inside 75m and rejects outside perimeter', () => {
      const insidePt = { latitude: 12.9864, longitude: 77.7381 }; // ~11m away
      const outsidePt = { latitude: 12.9880, longitude: 77.7381 }; // ~188m away

      const insideCheck = GeofenceEngine.evaluateGeofence(insidePt, worksiteLoc, 75);
      assert.equal(insideCheck.isInside, true);
      assert.ok(insideCheck.distanceToCenterMeters < 75);

      const outsideCheck = GeofenceEngine.evaluateGeofence(outsidePt, worksiteLoc, 75);
      assert.equal(outsideCheck.isInside, false);
      assert.ok(outsideCheck.distanceToCenterMeters > 75);
    });

    it('Dwell-Time Confirmation: Confirms verified arrival after 15s presence', () => {
      const insidePt = { latitude: 12.9864, longitude: 77.7381 };
      const enteredAt = Date.now() - 20 * 1000; // Entered 20s ago

      const check = GeofenceEngine.evaluateGeofence(insidePt, worksiteLoc, 75, { enteredAt, dwellSeconds: 20 });
      assert.equal(check.isInside, true);
      assert.ok(check.dwellTimeSeconds >= 15);
      assert.equal(check.verifiedArrival, true);
    });
  });

  describe('4. Dynamic ETA Engine & Travel Optimization', () => {
    it('Dynamic ETA: Adapts estimate when worker moves slower or faster than baseline', () => {
      const origin = { latitude: 12.9716, longitude: 77.6412 };
      const destination = { latitude: 12.9863, longitude: 77.7381 };

      const baseEta = DynamicETAEngine.computeETA(origin, destination, TravelMode.TWO_WHEELER);
      // High speed observed (e.g. 15 m/s vs default ~7.5 m/s)
      const fastEta = DynamicETAEngine.computeETA(origin, destination, TravelMode.TWO_WHEELER, 15.0);

      assert.ok(fastEta.remainingDurationSeconds < baseEta.remainingDurationSeconds);
      assert.ok(baseEta.remainingDistanceMeters > 0);
      assert.equal(baseEta.trafficStatus, TrafficStatus.NO_TRAFFIC_DATA);
    });
  });

  describe('5. Offline Breadcrumb Buffer & Batch Replay Synchronizer', () => {
    it('Offline Buffer: Replays breadcrumbs strictly ordered by sequence number', () => {
      const sessionId = 'trk_offline_test_01';
      OfflineBreadcrumbBuffer.markSynced(sessionId);

      // Add out-of-order points
      OfflineBreadcrumbBuffer.addBreadcrumb({
        sessionId,
        sequenceNumber: 3,
        location: { latitude: 12.973, longitude: 77.643, accuracyMeters: 8, recordedAt: new Date().toISOString() },
        capturedAt: new Date().toISOString(),
      });
      OfflineBreadcrumbBuffer.addBreadcrumb({
        sessionId,
        sequenceNumber: 1,
        location: { latitude: 12.971, longitude: 77.641, accuracyMeters: 8, recordedAt: new Date().toISOString() },
        capturedAt: new Date().toISOString(),
      });
      OfflineBreadcrumbBuffer.addBreadcrumb({
        sessionId,
        sequenceNumber: 2,
        location: { latitude: 12.972, longitude: 77.642, accuracyMeters: 8, recordedAt: new Date().toISOString() },
        capturedAt: new Date().toISOString(),
      });

      const buffered = OfflineBreadcrumbBuffer.getBufferedPoints(sessionId);
      assert.equal(buffered.length, 3);
      assert.equal(buffered[0].sequenceNumber, 1);
      assert.equal(buffered[1].sequenceNumber, 2);
      assert.equal(buffered[2].sequenceNumber, 3);

      OfflineBreadcrumbBuffer.markSynced(sessionId);
      assert.equal(OfflineBreadcrumbBuffer.getBufferedPoints(sessionId).length, 0);
    });
  });

  describe('6. Emergency Location Sharing Safety Service', () => {
    it('Emergency Sharing: Creates secure token, resolves public view, and revokes session', () => {
      const workerId = 'usr-ramesh-01';
      const session = EmergencyLocationSharingService.createEmergencySession(
        workerId,
        'Manjunath Gowda',
        '9845066778',
        60,
        { latitude: 12.9716, longitude: 77.6412 }
      );

      assert.ok(session.token.startsWith('sos_'));
      assert.equal(session.isActive, true);

      // Public resolution
      const resolved = EmergencyLocationSharingService.getSession(session.token);
      assert.ok(resolved);
      assert.equal(resolved?.workerId, workerId);
      assert.equal(resolved?.contactName, 'Manjunath Gowda');

      // Revocation
      const revoked = EmergencyLocationSharingService.revokeSession(session.token);
      assert.equal(revoked, true);

      // Post-revocation access is blocked
      assert.equal(EmergencyLocationSharingService.getSession(session.token), null);
    });
  });

  describe('7. Journey State Machine Governance', () => {
    it('State Machine: Allows legal sequential journey lifecycle transitions', () => {
      assert.equal(canTransitionJourney(JourneyState.NOT_STARTED, JourneyState.PREPARING), true);
      assert.equal(canTransitionJourney(JourneyState.PREPARING, JourneyState.EN_ROUTE), true);
      assert.equal(canTransitionJourney(JourneyState.EN_ROUTE, JourneyState.NEAR_WORKSITE), true);
      assert.equal(canTransitionJourney(JourneyState.NEAR_WORKSITE, JourneyState.ARRIVED), true);
      assert.equal(canTransitionJourney(JourneyState.ARRIVED, JourneyState.CHECKED_IN), true);
      assert.equal(canTransitionJourney(JourneyState.CHECKED_IN, JourneyState.WORKING), true);
      assert.equal(canTransitionJourney(JourneyState.WORKING, JourneyState.COMPLETED), true);
    });

    it('State Machine: Rejects invalid or skipped states', () => {
      assert.equal(canTransitionJourney(JourneyState.NOT_STARTED, JourneyState.COMPLETED), false);
      assert.equal(canTransitionJourney(JourneyState.COMPLETED, JourneyState.EN_ROUTE), false);
      assert.equal(canTransitionJourney(JourneyState.CANCELLED, JourneyState.ARRIVED), false);
    });
  });

  // End-to-End HTTP API Integration Tests
  describe('8. End-to-End Geospatial & Tracking REST API Integration', () => {
    let server;
    let baseUrl;
    let workerToken;
    let employerToken;
    let unauthorizedEmployerToken;
    const sessionManager = new SecureSessionManager();

    before(async () => {
      const app = createApp();
      await new Promise((resolve) => {
        server = app.listen(0, () => {
          const port = server.address().port;
          baseUrl = `http://127.0.0.1:${port}`;
          resolve();
        });
      });

      // Obtain session tokens
      const workerSession = await sessionManager.createSession('usr-ramesh-01', UserRole.WORKER);
      workerToken = workerSession.accessToken;

      const employerSession = await sessionManager.createSession('emp-vikram-01', UserRole.CONTRACTOR);
      employerToken = employerSession.accessToken;

      const otherEmployerSession = await sessionManager.createSession('emp-sneha-03', UserRole.INDIVIDUAL_EMPLOYER);
      unauthorizedEmployerToken = otherEmployerSession.accessToken;
    });

    after(async () => {
      if (server) {
        await new Promise((resolve) => server.close(resolve));
      }
    });

    it('API: POST /api/v1/routes/calculate calculates multimodal route', async () => {
      const res = await fetch(`${baseUrl}/api/v1/routes/calculate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: { latitude: 12.9716, longitude: 77.6412 },
          destination: { latitude: 12.9863, longitude: 77.7381 },
          travelMode: TravelMode.TWO_WHEELER,
          considerTraffic: false,
        }),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.ok(data.routeId);
      assert.ok(data.distanceMeters > 10000);
      assert.ok(data.steps.length >= 4);
      assert.equal(data.trafficStatus, TrafficStatus.NO_TRAFFIC_DATA);
    });

    it('API: POST /api/v1/routes/estimate computes transit fare and net take-home wage in paise', async () => {
      const res = await fetch(`${baseUrl}/api/v1/routes/estimate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          origin: { latitude: 12.9716, longitude: 77.6412 },
          destination: { latitude: 12.9863, longitude: 77.7381 },
          travelMode: TravelMode.TWO_WHEELER,
          wageOfferedPaise: 95000, // ₹950
        }),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.ok(data.estimatedTravelCostPaise > 0);
      assert.ok(data.netWagePaise > 0);
      assert.ok(data.netWagePaise < 95000);
      assert.equal(Number.isInteger(data.estimatedTravelCostPaise), true);
      assert.equal(Number.isInteger(data.netWagePaise), true);
    });

    it('API: POST /api/v1/locations/geocode and reverse-geocode resolve Bengaluru addresses', async () => {
      const geoRes = await fetch(`${baseUrl}/api/v1/locations/geocode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: 'Whitefield' }),
      });
      assert.equal(geoRes.status, 200);
      const geoData = await geoRes.json();
      assert.equal(geoData.success, true);
      assert.ok(geoData.results.length > 0);
      assert.equal(geoData.results[0].name, 'Whitefield');

      const revRes = await fetch(`${baseUrl}/api/v1/locations/reverse-geocode`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ latitude: 12.9863, longitude: 77.7381 }),
      });
      assert.equal(revRes.status, 200);
      const revData = await revRes.json();
      assert.equal(revData.success, true);
      assert.match(revData.formattedAddress, /Whitefield|Bengaluru/);
    });

    it('API: POST /api/v1/assignments/:id/tracking/start requires worker consent and starts session', async () => {
      // Missing consent is rejected
      const noConsentRes = await fetch(`${baseUrl}/api/v1/assignments/assign-01/tracking/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerToken}`,
        },
        body: JSON.stringify({
          consentGranted: false,
          travelMode: TravelMode.TWO_WHEELER,
        }),
      });
      assert.equal(noConsentRes.status, 400);

      // With consent succeeds
      const startRes = await fetch(`${baseUrl}/api/v1/assignments/assign-01/tracking/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerToken}`,
        },
        body: JSON.stringify({
          consentGranted: true,
          travelMode: TravelMode.TWO_WHEELER,
          estimatedDurationMinutes: 90,
        }),
      });
      assert.equal(startRes.status, 201);
      const session = await startRes.json();
      assert.equal(session.status, TrackingSessionStatus.ACTIVE);
      assert.equal(session.travelMode, TravelMode.TWO_WHEELER);
      assert.equal(session.consentGranted, true);
    });

    it('API: Strict RBAC: Authorized employer can view live location; unauthorized employer receives 403', async () => {
      // 1. Authorized hiring employer (Vikram) can access location
      const authRes = await fetch(`${baseUrl}/api/v1/assignments/assign-01/tracking/location`, {
        headers: { Authorization: `Bearer ${employerToken}` },
      });
      assert.equal(authRes.status, 200);
      const authData = await authRes.json();
      assert.equal(authData.active, true);
      assert.ok(authData.location);

      // 2. Unauthorized third-party employer (Sneha) receives 403 Forbidden!
      const unauthRes = await fetch(`${baseUrl}/api/v1/assignments/assign-01/tracking/location`, {
        headers: { Authorization: `Bearer ${unauthorizedEmployerToken}` },
      });
      assert.equal(unauthRes.status, 403);
      const unauthData = await unauthRes.json();
      assert.match(unauthData.error, /access denied/i);
    });

    it('API: POST /api/v1/tracking/:id/telemetry ingests location and evaluates geofence', async () => {
      // 40m forward movement recorded at current time (>30s after seed recordedAt)
      const validPoint = {
        location: {
          latitude: 12.9756,
          longitude: 77.6524,
          accuracyMeters: 8.0,
          speedMps: 8.5,
          headingDegrees: 80,
          recordedAt: new Date().toISOString(),
        },
        batteryLevel: 88,
      };

      const res = await fetch(`${baseUrl}/api/v1/tracking/assign-01/telemetry`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerToken}`,
        },
        body: JSON.stringify(validPoint),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.equal(data.quality, LocationQuality.HIGH);
      assert.ok(data.totalDistanceTraveledMeters > 0);
    });

    it('API: POST /api/v1/tracking/:id/telemetry/batch syncs offline breadcrumbs', async () => {
      // Consecutive breadcrumbs advancing along corridor 5s apart
      const t0 = Date.now();
      const batchPayload = {
        sessionId: 'trk_session_01',
        breadcrumbs: [
          {
            sessionId: 'trk_session_01',
            sequenceNumber: 1,
            location: { latitude: 12.9758, longitude: 77.6527, accuracyMeters: 8, recordedAt: new Date(t0 + 5000).toISOString() },
            capturedAt: new Date(t0 + 5000).toISOString(),
          },
          {
            sessionId: 'trk_session_01',
            sequenceNumber: 2,
            location: { latitude: 12.9760, longitude: 77.6530, accuracyMeters: 7, recordedAt: new Date(t0 + 10000).toISOString() },
            capturedAt: new Date(t0 + 10000).toISOString(),
          },
        ],
      };

      const res = await fetch(`${baseUrl}/api/v1/tracking/assign-01/telemetry/batch`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerToken}`,
        },
        body: JSON.stringify(batchPayload),
      });

      assert.equal(res.status, 200);
      const data = await res.json();
      assert.equal(data.success, true);
      assert.equal(data.processedCount, 2);
    });

    it('API: GET /api/v1/assignments/:id/eta returns dynamic ETA', async () => {
      const res = await fetch(`${baseUrl}/api/v1/assignments/assign-01/eta`, {
        headers: { Authorization: `Bearer ${employerToken}` },
      });
      if (res.status !== 200) {
        const err = await res.json();
        console.error('DEBUG TELEMETRY ERROR:', res.status, err);
      }
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.ok(data.remainingDistanceMeters > 0);
      assert.ok(data.remainingDurationSeconds > 0);
      assert.equal(data.trafficStatus, TrafficStatus.NO_TRAFFIC_DATA);
    });

    it('API: POST /api/v1/assignments/:id/arrival/confirm verifies geofence arrival and transitions status', async () => {
      // 1. Outside coordinates fail arrival confirmation
      const outsideRes = await fetch(`${baseUrl}/api/v1/assignments/assign-01/arrival/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerToken}`,
        },
        body: JSON.stringify({
          location: { latitude: 12.9716, longitude: 77.6412 }, // Indiranagar (10 km away)
        }),
      });
      assert.equal(outsideRes.status, 400);

      // 2. Inside coordinates (within 75m of Whitefield worksite 12.9863, 77.7381) succeed
      const insideRes = await fetch(`${baseUrl}/api/v1/assignments/assign-01/arrival/confirm`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerToken}`,
        },
        body: JSON.stringify({
          location: { latitude: 12.98635, longitude: 77.73815 }, // ~7m away
        }),
      });
      assert.equal(insideRes.status, 200);
      const insideData = await insideRes.json();
      assert.equal(insideData.verified, true);
      assert.equal(insideData.state, JourneyState.ARRIVED);
    });

    it('API: GET /api/v1/organizations/:id/control-tower returns employer multi-worker dashboard', async () => {
      const res = await fetch(`${baseUrl}/api/v1/organizations/org-vikram-const-01/control-tower`, {
        headers: { Authorization: `Bearer ${employerToken}` },
      });
      assert.equal(res.status, 200);
      const data = await res.json();
      assert.ok(data.workforce.length > 0);
      assert.equal(data.workforce[0].workerName, 'Ramesh Kumar');
    });

    it('API: Safety: POST /api/v1/safety/emergency-share creates shareable emergency tracking session', async () => {
      const res = await fetch(`${baseUrl}/api/v1/safety/emergency-share`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${workerToken}`,
        },
        body: JSON.stringify({
          contactName: 'Manjunath Gowda',
          contactPhone: '9845066778',
          durationMinutes: 120,
          initialLocation: { latitude: 12.9863, longitude: 77.7381 },
        }),
      });

      assert.equal(res.status, 201);
      const data = await res.json();
      assert.ok(data.token.startsWith('sos_'));
      assert.ok(data.shareableUrl.includes(data.token));

      // Public endpoint can read emergency tracking without authorization header
      const pubRes = await fetch(`${baseUrl}/api/v1/safety/emergency-share/${data.token}`);
      assert.equal(pubRes.status, 200);
      const pubData = await pubRes.json();
      assert.equal(pubData.active, true);
      assert.equal(pubData.session.contactName, 'Manjunath Gowda');

      // Revocation
      const delRes = await fetch(`${baseUrl}/api/v1/safety/emergency-share/${data.token}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${workerToken}` },
      });
      assert.equal(delRes.status, 200);
    });

    it('API: POST /api/v1/assignments/:id/tracking/stop cuts live tracking access', async () => {
      const stopRes = await fetch(`${baseUrl}/api/v1/assignments/assign-01/tracking/stop`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${workerToken}` },
      });
      assert.equal(stopRes.status, 200);

      // Now query location -> session is stopped -> active: false
      const locRes = await fetch(`${baseUrl}/api/v1/assignments/assign-01/tracking/location`, {
        headers: { Authorization: `Bearer ${employerToken}` },
      });
      assert.equal(locRes.status, 200);
      const locData = await locRes.json();
      assert.equal(locData.active, false);
      assert.equal(locData.location, null);
    });
  });
});
