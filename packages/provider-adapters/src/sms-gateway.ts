/**
 * Kaam Setu (काम सेतु) — Production SMS Gateway Abstraction
 * Supports Indian Telecom DLT via MSG91, Twilio international routing, and sandbox development fallback.
 */

export interface ISmsGateway {
  readonly providerName: string;
  sendOtp(phoneNumber: string, otpCode: string, templateParams?: Record<string, string>): Promise<{
    success: boolean;
    providerMessageId?: string;
    error?: string;
  }>;
}

/**
 * Normalizes Indian phone numbers into standard E.164 (+91XXXXXXXXXX) and raw 10-digit formats.
 */
export function normalizeIndianPhoneNumber(rawPhone: string): {
  e164: string;
  tenDigit: string;
  countryCode: string;
  isValid: boolean;
} {
  const digits = (rawPhone || '').replace(/\D/g, '');
  let tenDigit = '';

  if (digits.length === 10) {
    tenDigit = digits;
  } else if (digits.length === 12 && digits.startsWith('91')) {
    tenDigit = digits.slice(2);
  } else if (digits.length === 11 && digits.startsWith('0')) {
    tenDigit = digits.slice(1);
  } else {
    return {
      e164: rawPhone,
      tenDigit: digits,
      countryCode: '91',
      isValid: false,
    };
  }

  // Validate Indian mobile numbers: first digit 6, 7, 8, or 9
  const isValid = /^[6-9]\d{9}$/.test(tenDigit);

  return {
    e164: `+91${tenDigit}`,
    tenDigit,
    countryCode: '91',
    isValid,
  };
}

/**
 * MSG91 SMS Provider Adapter (Preferred for India)
 * Uses MSG91 OTP API (Send OTP v5) with DLT template compliance.
 */
export class Msg91SmsGateway implements ISmsGateway {
  readonly providerName = 'MSG91';
  private authKey: string;
  private templateId: string;
  private senderId?: string;

  constructor() {
    this.authKey = process.env.MSG91_AUTH_KEY || '';
    this.templateId = process.env.MSG91_TEMPLATE_ID || '';
    this.senderId = process.env.MSG91_SENDER_ID || '';
  }

  async sendOtp(phoneNumber: string, otpCode: string): Promise<{
    success: boolean;
    providerMessageId?: string;
    error?: string;
  }> {
    if (!this.authKey || !this.templateId) {
      return {
        success: false,
        error: 'MSG91 configuration incomplete: MSG91_AUTH_KEY or MSG91_TEMPLATE_ID missing in environment.',
      };
    }

    const normalized = normalizeIndianPhoneNumber(phoneNumber);
    if (!normalized.isValid) {
      return {
        success: false,
        error: `Invalid Indian mobile number: ${phoneNumber}`,
      };
    }

    try {
      // MSG91 OTP API v5: https://control.msg91.com/api/v5/otp
      const url = new URL('https://control.msg91.com/api/v5/otp');
      url.searchParams.append('template_id', this.templateId);
      url.searchParams.append('mobile', `91${normalized.tenDigit}`);
      url.searchParams.append('authkey', this.authKey);
      url.searchParams.append('otp', otpCode);
      url.searchParams.append('otp_expiry', '3'); // 3 minutes expiration
      if (this.senderId) {
        url.searchParams.append('sender', this.senderId);
      }

      const response = await fetch(url.toString(), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      const data = (await response.json().catch(() => ({}))) as Record<string, any>;

      if (!response.ok || data.type === 'error') {
        const errorMsg = data.message || `MSG91 gateway error (HTTP ${response.status})`;
        console.error(`[MSG91 Gateway] Dispatch failed to 91${normalized.tenDigit}:`, errorMsg);
        return {
          success: false,
          error: errorMsg,
        };
      }

      console.log(`[MSG91 Gateway] OTP successfully dispatched to 91${normalized.tenDigit}. Request ID: ${data.request_id || 'OK'}`);
      return {
        success: true,
        providerMessageId: data.request_id || 'msg91_dispatched',
      };
    } catch (err: any) {
      console.error('[MSG91 Gateway] Network connection error:', err);
      return {
        success: false,
        error: err.message || 'Network error reaching MSG91 telecom gateway',
      };
    }
  }
}

/**
 * Twilio SMS Provider Adapter (Fallback international gateway)
 */
export class TwilioSmsGateway implements ISmsGateway {
  readonly providerName = 'TWILIO';
  private accountSid: string;
  private authToken: string;
  private fromNumber: string;

  constructor() {
    this.accountSid = process.env.TWILIO_ACCOUNT_SID || '';
    this.authToken = process.env.TWILIO_AUTH_TOKEN || '';
    this.fromNumber = process.env.TWILIO_PHONE_NUMBER || '';
  }

  async sendOtp(phoneNumber: string, otpCode: string): Promise<{
    success: boolean;
    providerMessageId?: string;
    error?: string;
  }> {
    if (!this.accountSid || !this.authToken || !this.fromNumber) {
      return {
        success: false,
        error: 'Twilio configuration incomplete: TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN or TWILIO_PHONE_NUMBER missing.',
      };
    }

    const normalized = normalizeIndianPhoneNumber(phoneNumber);
    const toPhone = normalized.isValid ? normalized.e164 : phoneNumber;

    try {
      const endpoint = `https://api.twilio.com/2010-04-01/Accounts/${this.accountSid}/Messages.json`;
      const authHeader = 'Basic ' + Buffer.from(`${this.accountSid}:${this.authToken}`).toString('base64');
      const bodyParams = new URLSearchParams();
      bodyParams.append('To', toPhone);
      bodyParams.append('From', this.fromNumber);
      bodyParams.append('Body', `Your Kaam Setu verification code is: ${otpCode}. Valid for 3 minutes. Do not share this code.`);

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Authorization': authHeader,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: bodyParams.toString(),
      });

      const data = (await response.json().catch(() => ({}))) as Record<string, any>;

      if (!response.ok) {
        const errorMsg = data.message || `Twilio dispatch failed with HTTP ${response.status}`;
        console.error(`[Twilio Gateway] Dispatch failed to ${toPhone}:`, errorMsg);
        return {
          success: false,
          error: errorMsg,
        };
      }

      console.log(`[Twilio Gateway] OTP dispatched to ${toPhone}. SID: ${data.sid}`);
      return {
        success: true,
        providerMessageId: data.sid,
      };
    } catch (err: any) {
      console.error('[Twilio Gateway] Network error:', err);
      return {
        success: false,
        error: err.message || 'Network error reaching Twilio gateway',
      };
    }
  }
}

/**
 * Sandbox / Local Development Adapter
 * Logs OTP dispatch securely to local server console without external transmission.
 */
export class SandboxSmsGateway implements ISmsGateway {
  readonly providerName = 'SANDBOX';

  async sendOtp(phoneNumber: string, otpCode: string): Promise<{
    success: boolean;
    providerMessageId?: string;
    error?: string;
  }> {
    const normalized = normalizeIndianPhoneNumber(phoneNumber);
    const destination = normalized.isValid ? normalized.e164 : phoneNumber;

    console.log('==============================================================');
    console.log('[SANDBOX SMS GATEWAY] Real SMS Gateway Credentials Pending');
    console.log(`[DESTINATION] ${destination}`);
    console.log(`[OTP CODE]    ${otpCode} (Valid for 180s)`);
    console.log(`[NOTICE]      To deliver real SMS to physical devices, configure`);
    console.log(`              SMS_PROVIDER=MSG91 and MSG91_AUTH_KEY in your .env`);
    console.log('==============================================================');

    return {
      success: true,
      providerMessageId: `sandbox_${Date.now()}`,
    };
  }
}

/**
 * Factory for creating configured SMS Gateway
 */
export function getSmsGateway(): ISmsGateway {
  const provider = (process.env.SMS_PROVIDER || '').toUpperCase();

  if (provider === 'MSG91') {
    return new Msg91SmsGateway();
  } else if (provider === 'TWILIO') {
    return new TwilioSmsGateway();
  }

  // If MSG91 keys exist even without explicit flag, prefer MSG91
  if (process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID) {
    return new Msg91SmsGateway();
  }

  return new SandboxSmsGateway();
}
