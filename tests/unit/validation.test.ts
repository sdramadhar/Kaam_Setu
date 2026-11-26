import { describe, it, expect } from 'vitest';
import { RequestOtpSchema, VerifyOtpSchema, CreateJobSchema } from '../../packages/validation/src/index';
import { TradeCategory, WageType } from '../../packages/shared-types/src/index';

describe('Validation Schemas', () => {
  it('should accept valid 10-digit Indian phone numbers', () => {
    const valid = RequestOtpSchema.safeParse({ phoneNumber: '9845012345' });
    expect(valid.success).toBe(true);
  });

  it('should reject invalid phone numbers', () => {
    const invalid1 = RequestOtpSchema.safeParse({ phoneNumber: '12345' });
    const invalid2 = RequestOtpSchema.safeParse({ phoneNumber: '5845012345' }); // Must start with 6-9
    expect(invalid1.success).toBe(false);
    expect(invalid2.success).toBe(false);
  });

  it('should validate 6-digit OTP codes', () => {
    const valid = VerifyOtpSchema.safeParse({ phoneNumber: '9845012345', otpCode: '777888' });
    const invalid = VerifyOtpSchema.safeParse({ phoneNumber: '9845012345', otpCode: '12' });
    expect(valid.success).toBe(true);
    expect(invalid.success).toBe(false);
  });

  it('should enforce integer wage in paise for job creation', () => {
    const validJob = CreateJobSchema.safeParse({
      title: 'Senior Brick Mason for Boundary Wall',
      description: 'Require master mason for high-finish brickwork at residential worksite.',
      trade: TradeCategory.MASONRY,
      wageType: WageType.DAILY,
      wageOfferedPaise: 95000, // ₹950
      headcountRequired: 2,
      startDate: '2026-11-28',
      startTime: '08:30',
      estimatedDurationHours: 8,
      worksiteAddress: 'Prestige Boulevard, ECC Road, Whitefield',
      worksiteLocation: { latitude: 12.9863, longitude: 77.7381 },
      safetyGearRequired: ['HELMET', 'STEEL_TOE_BOOTS'],
      toolsProvided: true,
    });

    expect(validJob.success).toBe(true);
  });
});
