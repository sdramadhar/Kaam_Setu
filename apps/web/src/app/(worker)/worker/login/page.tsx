'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ShieldCheck, ArrowRight, ArrowLeft, RefreshCw, AlertCircle, Info } from 'lucide-react';
import {
  apiFetch,
  extractApiErrorMessage,
  normalizeIndianMobileInput,
} from '@/lib/api-client';

export default function WorkerLoginPage() {
  const router = useRouter();
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otpCode, setOtpCode] = useState('');
  const [step, setStep] = useState<'PHONE' | 'OTP'>('PHONE');
  const [challengeId, setChallengeId] = useState('');
  const [sandboxNotice, setSandboxNotice] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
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

  const handleRequestOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (isLoading) return;
    setErrorMessage('');
    setSandboxNotice('');

    const phoneCheck = normalizeIndianMobileInput(phoneNumber);
    if (!phoneCheck.valid) {
      setErrorMessage(phoneCheck.error || 'Please enter a valid 10-digit mobile number.');
      return;
    }

    setIsLoading(true);
    try {
      const data = await apiFetch<any>('/api/v1/auth/otp/request', {
        method: 'POST',
        skipAuth: true,
        body: {
          phoneNumber: phoneCheck.e164,
          purpose: 'LOGIN',
        },
      });
      setChallengeId(data.challengeId || '');
      if (data.sandboxMode) {
        setSandboxNotice(
          'Development sandbox mode is active: check the local API console for your 6-digit [OTP CODE].'
        );
      }
      setStep('OTP');
      startCountdown();
    } catch (err: any) {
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
      setErrorMessage('Please enter the complete 6-digit OTP.');
      return;
    }

    const phoneCheck = normalizeIndianMobileInput(phoneNumber);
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
          purpose: 'LOGIN',
          role: 'WORKER',
        },
      });

      const resolvedProfile = {
        id: data.user?.id,
        phone: data.user?.phoneNumber || phoneCheck.e164,
        name: data.user?.fullName || 'Worker Account',
        primarySkill: data.workerProfile?.primaryOccupation || 'CARPENTER',
        availabilityStatus: data.workerProfile?.availabilityStatus || 'AVAILABLE',
        role: 'WORKER',
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem('kaamsetu_accessToken', data.tokens.accessToken);
        localStorage.setItem('kaamsetu_role', 'WORKER');
        if (data.user) {
          localStorage.setItem('kaamsetu_user', JSON.stringify(data.user));
        }
        localStorage.setItem('kaamsetu_worker_profile', JSON.stringify(resolvedProfile));
      }
      router.push('/worker/dashboard');
    } catch (err: any) {
      setErrorMessage(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center py-10 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 hover:text-emerald-900 mb-6"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
        <div className="w-12 h-12 rounded-xl bg-emerald-800 text-white font-bold text-xl flex items-center justify-center mx-auto shadow-md">
          KS
        </div>
        <h2 className="mt-4 text-center text-2xl font-black text-slate-900 tracking-tight">
          Worker Portal Login
        </h2>
        <p className="mt-1 text-center text-xs text-slate-600">
          कामगार लॉगिन • ಕಾರ್ಮಿಕ ಲಾಗಿನ್ • 0% Platform Commission
        </p>
      </div>

      <div className="mt-6 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-5 shadow-sm rounded-2xl border border-slate-200 sm:px-10">
          {errorMessage && (
            <div
              role="alert"
              className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 flex items-start gap-2.5 text-xs text-red-700"
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === 'PHONE' ? (
            <form onSubmit={handleRequestOtp} noValidate className="space-y-5">
              <div>
                <label htmlFor="workerPhone" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                  Mobile Number (मोबाइल नंबर)
                </label>
                <div className="mt-1.5 flex rounded-lg shadow-sm">
                  <span className="inline-flex items-center px-3.5 rounded-l-lg border border-r-0 border-slate-300 bg-slate-50 text-slate-600 text-sm font-semibold">
                    +91
                  </span>
                  <input
                    type="tel"
                    inputMode="numeric"
                    id="workerPhone"
                    name="workerPhone"
                    autoComplete="tel"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    placeholder="Enter 10-digit mobile number"
                    className="flex-1 min-w-0 block w-full px-3.5 py-2.5 rounded-none rounded-r-lg border border-slate-300 focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 text-sm font-medium"
                    required
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-50/70 rounded-xl border border-emerald-100 text-[11px] text-emerald-900 leading-relaxed">
                <strong>Zero Commission Invariant:</strong> You will keep 100% of your earnings. Verification codes are sent to your mobile phone.
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg shadow text-sm font-bold text-white bg-emerald-800 hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-700 transition disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Sending Verification Code...
                  </>
                ) : (
                  <>
                    Send OTP (कोड भेजें) <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              {sandboxNotice && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-[11px] flex items-start gap-2">
                  <Info className="w-4 h-4 shrink-0 mt-0.5 text-emerald-700" />
                  <span>{sandboxNotice}</span>
                </div>
              )}

              <div>
                <div className="flex justify-between items-center">
                  <label htmlFor="workerOtp" className="block text-xs font-bold uppercase tracking-wider text-slate-700">
                    6-Digit Verification Code
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStep('PHONE');
                      setOtpCode('');
                      setErrorMessage('');
                    }}
                    className="text-[11px] text-emerald-800 hover:underline font-semibold"
                  >
                    Change Number
                  </button>
                </div>
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  id="workerOtp"
                  name="workerOtp"
                  maxLength={6}
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  placeholder="Enter 6-digit OTP"
                  className="mt-1.5 block w-full px-3.5 py-2.5 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-emerald-700 focus:border-emerald-700 text-base font-mono tracking-widest text-center"
                  required
                />
              </div>

              <div className="flex items-center justify-between text-xs text-slate-500">
                <span>Didn&apos;t receive code?</span>
                {countdown > 0 ? (
                  <span className="font-mono text-slate-400">Resend in {countdown}s</span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleRequestOtp()}
                    disabled={isLoading}
                    className="font-bold text-emerald-800 hover:underline disabled:opacity-50"
                  >
                    Resend Code
                  </button>
                )}
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length < 6}
                className="w-full flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg shadow text-sm font-bold text-white bg-emerald-800 hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-700 transition disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Verifying...
                  </>
                ) : (
                  <>
                    Verify &amp; Access Dashboard <ShieldCheck className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          )}

          <div className="mt-6 border-t border-slate-100 pt-5 text-center">
            <p className="text-xs text-slate-600">
              New to Kaam Setu?{' '}
              <Link href="/worker/register" className="font-bold text-emerald-800 hover:text-emerald-900">
                Register as a Skilled Trade Worker (निःशुल्क)
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
