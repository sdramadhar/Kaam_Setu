import test, { describe, it } from 'node:test';
import assert from 'node:assert/strict';

// Import our domain modules directly using relative paths
import {
  UserRole,
  TradeCategory,
  JobStatus,
  AssignmentStatus,
  canTransitionAssignment,
} from '../../packages/shared-types/src/index.ts';
import { calculateNetEarnings } from '../../packages/config/src/index.ts';
import { SandboxRoutingAdapter, SandboxSmsAdapter, SandboxPaymentAdapter } from '../../packages/provider-adapters/src/index.ts';

describe('ShramSetu AI — Core Domain & Engineering Suite', () => {
  it('Journey State Machine: Enforces valid sequential lifecycle', () => {
    assert.equal(canTransitionAssignment(AssignmentStatus.REQUESTED, AssignmentStatus.OFFERED), true);
    assert.equal(canTransitionAssignment(AssignmentStatus.OFFERED, AssignmentStatus.ACCEPTED), true);
    assert.equal(canTransitionAssignment(AssignmentStatus.ACCEPTED, AssignmentStatus.PREPARING), true);
    assert.equal(canTransitionAssignment(AssignmentStatus.PREPARING, AssignmentStatus.EN_ROUTE), true);
    assert.equal(canTransitionAssignment(AssignmentStatus.EN_ROUTE, AssignmentStatus.ARRIVED), true);
    assert.equal(canTransitionAssignment(AssignmentStatus.ARRIVED, AssignmentStatus.CHECKED_IN), true);
    assert.equal(canTransitionAssignment(AssignmentStatus.CHECKED_IN, AssignmentStatus.WORKING), true);
    assert.equal(canTransitionAssignment(AssignmentStatus.WORKING, AssignmentStatus.COMPLETED), true);
    assert.equal(canTransitionAssignment(AssignmentStatus.COMPLETED, AssignmentStatus.PAID), true);
  });

  it('Journey State Machine: Rejects invalid or skipped states', () => {
    assert.equal(canTransitionAssignment(AssignmentStatus.OFFERED, AssignmentStatus.COMPLETED), false);
    assert.equal(canTransitionAssignment(AssignmentStatus.EN_ROUTE, AssignmentStatus.PAID), false);
    assert.equal(canTransitionAssignment(AssignmentStatus.PAID, AssignmentStatus.ACCEPTED), false);
  });

  it('Net Earnings Optimizer: Zero transit cost for walking radius (<= 1.5 km)', () => {
    const gross = 90000; // ₹900
    const distanceMeters = 1200; // 1.2 km
    const result = calculateNetEarnings(gross, distanceMeters);

    assert.equal(result.travelCostPaise, 0);
    assert.equal(result.netEarningsPaise, 90000);
    assert.ok(result.commuteMinutes > 0);
  });

  it('Net Earnings Optimizer: Accurately computes transit deduction for commute (> 1.5 km)', () => {
    const gross = 95000; // ₹950
    const distanceMeters = 8000; // 8 km
    const result = calculateNetEarnings(gross, distanceMeters);

    // Base ₹10 (1000 paise) + 8 * ₹1.5 (1200 paise) = 2200 paise
    assert.equal(result.travelCostPaise, 2200);
    assert.equal(result.netEarningsPaise, 95000 - 2200);
    assert.ok(result.commuteMinutes > 15);
  });

  it('Geospatial Geofence: Accurately admits within 75m and rejects beyond', () => {
    const worksite = { latitude: 12.9863, longitude: 77.7381 };
    const insideLoc = { latitude: 12.9864, longitude: 77.7382 };
    const outsideLoc = { latitude: 12.9815, longitude: 77.7290 };

    const checkInside = SandboxRoutingAdapter.isInsideGeofence(insideLoc, worksite, 75);
    const checkOutside = SandboxRoutingAdapter.isInsideGeofence(outsideLoc, worksite, 75);

    assert.equal(checkInside.isInside, true);
    assert.ok(checkInside.distanceToCenterMeters < 75);

    assert.equal(checkOutside.isInside, false);
    assert.ok(checkOutside.distanceToCenterMeters > 75);
  });

  it('Sandbox SMS Adapter: Generates and verifies OTP with sandbox bypass', async () => {
    const phone = '9845012345';
    const sendRes = await SandboxSmsAdapter.sendOtp(phone);
    assert.equal(sendRes.success, true);

    const verified = SandboxSmsAdapter.verifyOtp(phone, '777888');
    assert.equal(verified, true);
  });

  it('Sandbox Payment Adapter: Issues idempotent UPI order with integer paise', () => {
    const order = SandboxPaymentAdapter.createPaymentOrder('assign-test-123', 95000, 'idemp-key-456');
    assert.equal(order.amountPaise, 95000);
    assert.equal(order.currency, 'INR');
    assert.ok(order.upiIntentUrl.includes('950.00'));
  });
});
