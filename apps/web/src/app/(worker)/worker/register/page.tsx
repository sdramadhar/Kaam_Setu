'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserCheck, ArrowLeft, AlertCircle, RefreshCw, ShieldCheck, Info } from 'lucide-react';
import {
  apiFetch,
  extractApiErrorMessage,
  normalizeIndianMobileInput,
} from '@/lib/api-client';

export default function WorkerRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<'DETAILS' | 'OTP'>('DETAILS');
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [skill, setSkill] = useState('CARPENTER');
  const [locationConsent, setLocationConsent] = useState(true);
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
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) {
      nextErrors.name = 'Please enter at least 2 characters for your full name.';
    }
    const phoneCheck = normalizeIndianMobileInput(phone);
    if (!phoneCheck.valid) {
      nextErrors.phone = phoneCheck.error || 'Please enter a valid 10-digit Indian mobile number.';
    }
    setFieldErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      setErrorMessage(Object.values(nextErrors)[0]);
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
          'Development sandbox mode is active: no external SMS was sent. Enter the 6-digit [OTP CODE] printed in the local API console.'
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
      setErrorMessage(phoneCheck.error || 'Please enter a valid 10-digit mobile number.');
      return;
    }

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
          role: 'WORKER',
          fullName: name.trim(),
          primarySkill: skill,
          locationConsentGranted: locationConsent,
        },
      });

      const profile = {
        id: data.user?.id,
        phone: data.user?.phoneNumber || phoneCheck.e164,
        name: data.user?.fullName || name.trim(),
        primarySkill: data.workerProfile?.primaryOccupation || skill,
        availabilityStatus: data.workerProfile?.availabilityStatus || 'AVAILABLE',
        role: 'WORKER',
        registeredAt: data.user?.createdAt || new Date().toISOString(),
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem('kaamsetu_accessToken', data.tokens.accessToken);
        localStorage.setItem('kaamsetu_role', 'WORKER');
        localStorage.setItem('kaamsetu_user', JSON.stringify(data.user));
        localStorage.setItem('kaamsetu_worker_profile', JSON.stringify(profile));
      }

      router.push('/worker/dashboard');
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
        <div className="w-12 h-12 bg-emerald-800 rounded-xl flex items-center justify-center text-white mx-auto shadow-md">
          <UserCheck className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-center text-2xl sm:text-3xl font-extrabold text-slate-900">
          Worker Registration
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Join India&apos;s 0% commission skilled trade workforce.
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
                <label htmlFor="workerName" className="block text-sm font-medium text-slate-700">
                  Full Legal Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="workerName"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  placeholder="e.g. Ramesh Kumar"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) setFieldErrors((prev) => ({ ...prev, name: '' }));
                  }}
                  aria-invalid={Boolean(fieldErrors.name)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 sm:text-sm"
                />
                {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name}</p>}
              </div>

              <div>
                <label htmlFor="workerRegPhone" className="block text-sm font-medium text-slate-700">
                  Mobile Phone Number <span className="text-red-600">*</span>
                </label>
                <div className="mt-1 flex rounded-lg shadow-sm">
                  <span className="inline-flex items-center px-3 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 text-slate-600 text-sm font-semibold">
                    +91
                  </span>
                  <input
                    id="workerRegPhone"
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
                    className="flex-1 min-w-0 block w-full px-3 py-2 rounded-none rounded-r-lg border border-slate-300 focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 sm:text-sm"
                  />
                </div>
                {fieldErrors.phone && <p className="mt-1 text-xs text-red-600">{fieldErrors.phone}</p>}
              </div>

              <div>
                <label htmlFor="workerSkill" className="block text-sm font-medium text-slate-700">
                  Primary Trade / Skill <span className="text-red-600">*</span>
                </label>
                <select
                  id="workerSkill"
                  name="skill"
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600 sm:text-sm bg-white"
                >
                  <option value="CARPENTER">Carpentry (बढ़ईगिरी / ಬಡಗಿ ಕೆಲಸ)</option>
                  <option value="ELECTRICIAN">Electrical (इलेक्ट्रिकल / ಎಲೆಕ್ಟ್ರಿಕಲ್)</option>
                  <option value="PLUMBER">Plumbing (प्लंबिंग / ಕೊಳಾಯಿ ಕೆಲಸ)</option>
                  <option value="MASON">Masonry (राजमिस्त्री / ಮೇಸ್ತ್ರಿ ಕೆಲಸ)</option>
                  <option value="PAINTER">Painting (पेंटिंग / ಪೇಂಟಿಂಗ್)</option>
                  <option value="HOUSEKEEPING">Sanitation / Housekeeping (सफाई / ಸ್ವಚ್ಛತೆ)</option>
                  <option value="WELDER">Welding (वेल्डिंग / ವೆಲ್ಡಿಂಗ್)</option>
                  <option value="GENERAL_LABOUR">General Skilled Helper (सहायक / ಸಹಾಯಕ)</option>
                </select>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-slate-600 cursor-pointer">
                <input
                  type="checkbox"
                  checked={locationConsent}
                  onChange={(e) => setLocationConsent(e.target.checked)}
                  className="mt-0.5 rounded border-slate-300 text-emerald-700 focus:ring-emerald-600"
                />
                <span>
                  Allow hyperlocal job matching with 300m–500m location privacy masking enabled.
                </span>
              </label>

              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100 text-xs text-emerald-800">
                <strong>Zero Commission Promise:</strong> You keep 100% of your wages. Registration is completely free.
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600 disabled:opacity-50"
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
                <Link href="/worker/login" className="text-xs text-emerald-700 font-semibold hover:underline">
                  Already registered? Sign in with OTP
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
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-start gap-2 leading-relaxed">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                  <span>{sandboxNotice}</span>
                </div>
              )}

              <div>
                <label htmlFor="workerRegOtp" className="sr-only">
                  6-digit OTP verification code
                </label>
                <input
                  id="workerRegOtp"
                  name="otpCode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  required
                  placeholder="• • • • • •"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="block w-full text-center tracking-widest text-2xl font-bold py-3 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-600 focus:border-emerald-600"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length < 6}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-semibold text-white bg-emerald-800 hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-600 disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Verifying...
                  </>
                ) : (
                  <>
                    <ShieldCheck className="w-4 h-4" /> Confirm OTP & Complete Registration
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
                      className="text-emerald-700 font-semibold hover:underline disabled:opacity-50"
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
