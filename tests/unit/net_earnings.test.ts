import { describe, it, expect } from 'vitest';
import { calculateNetEarnings } from '../../packages/config/src/index';

describe('Net Earnings Optimizer', () => {
  it('should assume zero monetary travel cost for walking distance (<= 1.5 km)', () => {
    const gross = 90000; // ₹900
    const distanceMeters = 1200; // 1.2 km
    const result = calculateNetEarnings(gross, distanceMeters);

    expect(result.travelCostPaise).toBe(0);
    expect(result.netEarningsPaise).toBe(90000);
    expect(result.commuteMinutes).toBeGreaterThan(0);
  });

  it('should deduct public transit fare for longer distances (> 1.5 km)', () => {
    const gross = 95000; // ₹950
    const distanceMeters = 8000; // 8 km
    const result = calculateNetEarnings(gross, distanceMeters);

    // Base ₹10 (1000 paise) + 8 * ₹1.5 (1200 paise) = 2200 paise (₹22)
    expect(result.travelCostPaise).toBe(2200);
    expect(result.netEarningsPaise).toBe(95000 - 2200);
    expect(result.commuteMinutes).toBeGreaterThan(15);
  });
});
