import { describe, it, expect } from 'vitest';
import { AssignmentStatus, canTransitionAssignment } from '../../packages/shared-types/src/index';

describe('Journey State Machine Transitions', () => {
  it('should allow valid sequential lifecycle transitions', () => {
    expect(canTransitionAssignment(AssignmentStatus.REQUESTED, AssignmentStatus.OFFERED)).toBe(true);
    expect(canTransitionAssignment(AssignmentStatus.OFFERED, AssignmentStatus.ACCEPTED)).toBe(true);
    expect(canTransitionAssignment(AssignmentStatus.ACCEPTED, AssignmentStatus.PREPARING)).toBe(true);
    expect(canTransitionAssignment(AssignmentStatus.PREPARING, AssignmentStatus.EN_ROUTE)).toBe(true);
    expect(canTransitionAssignment(AssignmentStatus.EN_ROUTE, AssignmentStatus.ARRIVED)).toBe(true);
    expect(canTransitionAssignment(AssignmentStatus.ARRIVED, AssignmentStatus.CHECKED_IN)).toBe(true);
    expect(canTransitionAssignment(AssignmentStatus.CHECKED_IN, AssignmentStatus.WORKING)).toBe(true);
    expect(canTransitionAssignment(AssignmentStatus.WORKING, AssignmentStatus.COMPLETED)).toBe(true);
    expect(canTransitionAssignment(AssignmentStatus.COMPLETED, AssignmentStatus.PAID)).toBe(true);
  });

  it('should reject illegal state transitions to prevent skipping journey checkpoints', () => {
    // Cannot jump directly from OFFERED to COMPLETED
    expect(canTransitionAssignment(AssignmentStatus.OFFERED, AssignmentStatus.COMPLETED)).toBe(false);
    // Cannot jump from EN_ROUTE to PAID without attendance check-in
    expect(canTransitionAssignment(AssignmentStatus.EN_ROUTE, AssignmentStatus.PAID)).toBe(false);
    // Once PAID, terminal state cannot transition
    expect(canTransitionAssignment(AssignmentStatus.PAID, AssignmentStatus.ACCEPTED)).toBe(false);
  });
});
