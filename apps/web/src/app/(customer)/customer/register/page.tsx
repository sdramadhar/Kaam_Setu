'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building, ArrowLeft, ShieldCheck, AlertCircle, RefreshCw, Info } from 'lucide-react';
import {
  apiFetch,
  extractApiErrorMessage,
  normalizeIndianMobileInput,
} from '@/lib/api-client';

const EMPLOYER_ROLE_MAP: Record<string, { role: string; employerType: string }> = {
  INDIVIDUAL: { role: 'INDIVIDUAL_EMPLOYER', employerType: 'INDIVIDUAL' },
  CONTRACTOR: { role: 'CONTRACTOR', employerType: 'CONTRACTOR' },
  BUSINESS_EMPLOYER: { role: 'BUSINESS_EMPLOYER', employerType: 'SMALL_BUSINESS' },
  ENTERPRISE: { role: 'ENTERPRISE_OWNER', employerType: 'ENTERPRISE' },
};

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<'DETAILS' | 'OTP'>('DETAILS');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState('INDIVIDUAL');
  const [consentAccepted, setConsentAccepted] = useState(true);
  const [otpCode, setOtpCode] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [sandboxNotice, setSandboxNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  const startCountdown = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setCountdown(60);
    timerRef.current = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          if (timerRef.current) clearInterval(timerRef.current);
          timerRef.current = null;
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const validateDetailsForm = (): { valid: boolean; e164: string } => {
    const nextFieldErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      nextFieldErrors.name = 'Please enter at least 2 characters for the contact person name.';
    }
    const phoneCheck = normalizeIndianMobileInput(phone);
    if (!phoneCheck.valid) {
      nextFieldErrors.phone = phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.';
    }
    if (!EMPLOYER_ROLE_MAP[type]) {
      nextFieldErrors.type = 'Please select a valid employer or contractor account type.';
    }
    if (!consentAccepted) {
      nextFieldErrors.consent = 'Please confirm consent to Terms and Privacy Policy before registering.';
    }
    setFieldErrors(nextFieldErrors);
    if (Object.keys(nextFieldErrors).length > 0) {
      setErrorMessage(Object.values(nextFieldErrors)[0]);
      return { valid: false, e164: '' };
    }
    return { valid: true, e164: phoneCheck.e164 };
  };

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isLoading) return;
    setErrorMessage('');
    setSandboxNotice('');

    const { valid, e164 } = validateDetailsForm();
    if (!valid) return;

    setIsLoading(true);
    try {
      const data = await apiFetch<any>('/api/v1/auth/otp/request', {
        method: 'POST',
        skipAuth: true,
        body: {
          phoneNumber: e164,
          purpose: 'REGISTER',
        },
      });

      setChallengeId(data.challengeId || '');
      if (data.sandboxMode) {
        setSandboxNotice(
          'Development sandbox mode is active: no external SMS was sent. Use the 6-digit [OTP CODE] logged in the local API console.'
        );
      }
      setStep('OTP');
      startCountdown();
    } catch (err: any) {
      if (err?.fieldErrors) setFieldErrors((prev) => ({ ...prev, ...err.fieldErrors }));
      setErrorMessage(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setErrorMessage('');
    const cleanOtp = otpCode.trim();
    if (!/^\d{6}$/.test(cleanOtp)) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    const phoneCheck = normalizeIndianMobileInput(phone);
    if (!phoneCheck.valid) {
      setErrorMessage(phoneCheck.error || 'Please enter a valid mobile number.');
      return;
    }

    const mapping = EMPLOYER_ROLE_MAP[type] || EMPLOYER_ROLE_MAP.INDIVIDUAL;

    setIsLoading(true);
    try {
      const data = await apiFetch<any>('/api/v1/auth/otp/verify', {
        method: 'POST',
        skipAuth: true,
        body: {
          phoneNumber: phoneCheck.e164,
          otpCode: cleanOtp,
          challengeId,
          purpose: 'REGISTER',
          role: mapping.role,
          employerType: mapping.employerType,
          fullName: name.trim(),
          companyName: company.trim() || undefined,
        },
      });

      const resolvedName = data.user?.fullName || name.trim();
      const resolvedCompany =
        data.employerProfile?.organizationName ||
        data.employerProfile?.businessName ||
        company.trim() ||
        (mapping.employerType === 'CONTRACTOR' ? 'Independent Contractor' : 'Individual Client');

      const profile = {
        id: data.user?.id,
        name: resolvedName,
        company: resolvedCompany,
        phone: data.user?.phoneNumber || phoneCheck.e164,
        type: mapping.employerType,
        role: data.user?.primaryRole || mapping.role,
        registeredAt: data.user?.createdAt || new Date().toISOString(),
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem('kaamsetu_accessToken', data.tokens.accessToken);
        localStorage.setItem('kaamsetu_role', 'CUSTOMER');
        localStorage.setItem('kaamsetu_user', JSON.stringify(data.user));
        localStorage.setItem('kaamsetu_customer_profile', JSON.stringify(profile));
      }

      router.push('/customer/dashboard');
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-emerald-800 text-sm font-semibold mb-6 hover:text-emerald-900"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <div className="w-12 h-12 bg-blue-800 rounded-xl flex items-center justify-center text-white mx-auto shadow-md">
          <Building className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-center text-2xl sm:text-3xl font-extrabold text-slate-900">
          Employer / Contractor Setup
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Hire verified skilled trade professionals on demand.
        </p>
      </div>

      <div className="mt-7 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-5 shadow-sm rounded-2xl border border-slate-200 sm:px-10">
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-xs flex items-start gap-2.5"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === 'DETAILS' ? (
            <form onSubmit={handleRequestOtp} noValidate className="space-y-4">
              <div>
                <label htmlFor="customerName" className="block text-sm font-medium text-slate-700">
                  Contact Person Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="customerName"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Anand Sharma"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 sm:text-sm"
                />
                {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
              </div>

              <div>
                <label htmlFor="customerType" className="block text-sm font-medium text-slate-700">
                  Account Type <span className="text-red-600">*</span>
                </label>
                <select
                  id="customerType"
                  name="type"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 sm:text-sm bg-white"
                >
                  <option value="INDIVIDUAL">Homeowner / Individual Client</option>
                  <option value="CONTRACTOR">Independent Contractor</option>
                  <option value="BUSINESS_EMPLOYER">Small / Medium Business</option>
                  <option value="ENTERPRISE">Construction / Commercial Enterprise</option>
                </select>
              </div>

              <div>
                <label htmlFor="customerCompany" className="block text-sm font-medium text-slate-700">
                  Company / Organization <span className="text-slate-400 font-normal">(Optional)</span>
                </label>
                <input
                  id="customerCompany"
                  name="company"
                  type="text"
                  autoComplete="organization"
                  placeholder="Optional for individuals & independent contractors"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600 sm:text-sm"
                />
              </div>

              <div>
                <label htmlFor="customerPhone" className="block text-sm font-medium text-slate-700">
                  Mobile Phone Number <span className="text-red-600">*</span>
                </label>
                <div className="mt-1 flex rounded-lg shadow-sm">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 text-slate-600 text-sm font-semibold">
                    +91
                  </span>
                  <input
                    id="customerPhone"
                    name="phone"
                    type="tel"
                    inputMode="numeric"
                    required
                    autoComplete="tel"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (fieldErrors.phone) setFieldErrors((prev) => ({ ...prev, phone: '' }));
                    }}
                    aria-invalid={Boolean(fieldErrors.phone)}
                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-lg border border-slate-300 focus:ring-2 focus:ring-blue-600 focus:border-blue-600 sm:text-sm"
                  />
                </div>
                {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 pt-1 cursor-pointer">
                <input
                  type="checkbox"
                  checked={consentAccepted}
                  onChange={(e) => setConsentAccepted(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-blue-800 focus:ring-blue-600"
                />
                <span>
                  I agree to the{' '}
                  <Link href="/terms" className="text-blue-700 font-semibold hover:underline">
                    Terms of Service
                  </Link>{' '}
                  and{' '}
                  <Link href="/privacy" className="text-blue-700 font-semibold hover:underline">
                    DPDP Privacy Notice
                  </Link>
                  .
                </span>
              </label>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Sending Verification OTP...
                  </>
                ) : (
                  'Verify Phone Number & Register'
                )}
              </button>

              <div className="text-center pt-2">
                <Link href="/customer/login" className="text-xs text-blue-700 font-semibold hover:underline">
                  Already have an account? Sign in with OTP
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center">
                <p className="text-xs text-slate-600">
                  Enter the 6-digit verification code for <strong>{phone}</strong>
                </p>
              </div>

              {sandboxNotice && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-[11px] flex items-start gap-2 leading-relaxed">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-blue-700" />
                  <span>{sandboxNotice}</span>
                </div>
              )}

              <div>
                <label htmlFor="customerOtp" className="sr-only">
                  6-digit OTP verification code
                </label>
                <input
                  id="customerOtp"
                  name="otpCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  placeholder="• • • • • •"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="block w-full text-center tracking-widest text-2xl font-bold py-3 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-blue-600 focus:border-blue-600"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length < 6}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-blue-800 hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-600 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" /> Confirm OTP & Complete Setup
                  </>
                )}
              </button>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setStep('DETAILS');
                    setOtpCode('');
                    setErrorMessage('');
                  }}
                  className="hover:text-slate-800 underline"
                >
                  Change phone number
                </button>
                <span>
                  {countdown > 0 ? (
                    `Resend in ${countdown}s`
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleRequestOtp()}
                      disabled={isLoading}
                      className="text-blue-700 font-semibold hover:underline disabled:opacity-50"
                    >
                      Resend OTP
                    </button>
                  )}
                </span>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
