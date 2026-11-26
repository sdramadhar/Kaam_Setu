import { describe, it, expect } from 'vitest';
import { SandboxRoutingAdapter } from '../../packages/provider-adapters/src/index';

describe('Geospatial Routing & Geofencing', () => {
  const worksite = { latitude: 12.9863, longitude: 77.7381 }; // Whitefield

  it('should accurately detect when worker is inside the 75m geofence', () => {
    // Worker is 20m away
    const workerNear = { latitude: 12.9864, longitude: 77.7382 };
    const check = SandboxRoutingAdapter.isInsideGeofence(workerNear, worksite, 75);

    expect(check.isInside).toBe(true);
    expect(check.distanceToCenterMeters).toBeLessThan(75);
  });

  it('should reject check-in when worker is outside the 75m geofence', () => {
    // Worker is ~500m away
    const workerFar = { latitude: 12.9815, longitude: 77.729 };
    const check = SandboxRoutingAdapter.isInsideGeofence(workerFar, worksite, 75);

    expect(check.isInside).toBe(false);
    expect(check.distanceToCenterMeters).toBeGreaterThan(75);
  });
});
