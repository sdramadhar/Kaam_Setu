'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building, ArrowLeft, ShieldCheck, AlertCircle } from 'lucide-react';

export default function CustomerRegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<'DETAILS' | 'OTP'>('DETAILS');
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [phone, setPhone] = useState('');
  const [type, setType] = useState('INDIVIDUAL');
  const [otpCode, setOtpCode] = useState('');
  const [challengeId, setChallengeId] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [countdown, setCountdown] = useState(0);

  const startCountdown = () => {
    setCountdown(60);
    const interval = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    const cleanPhone = phone.trim().replace(/\D/g, '');
    if (cleanPhone.length < 10) {
      setErrorMessage('Please enter a valid 10-digit mobile number.');
      return;
    }
    if (!name.trim()) {
      setErrorMessage('Please enter the contact person or business name.');
      return;
    }

    setIsLoading(true);
    try {
      const formattedPhone = cleanPhone.startsWith('91') && cleanPhone.length > 10
        ? `+${cleanPhone}`
        : `+91${cleanPhone.slice(-10)}`;

      const res = await fetch('/api/v1/auth/otp/request', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: formattedPhone,
          purpose: 'CUSTOMER_REGISTRATION',
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to dispatch verification challenge.');
      }

      setChallengeId(data.challengeId);
      setStep('OTP');
      startCountdown();
    } catch (err: any) {
      setErrorMessage(err.message || 'Unable to connect to authentication gateway.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');
    if (otpCode.length < 6) {
      setErrorMessage('Please enter the 6-digit verification code.');
      return;
    }

    setIsLoading(true);
    try {
      const cleanPhone = phone.trim().replace(/\D/g, '');
      const formattedPhone = cleanPhone.startsWith('91') && cleanPhone.length > 10
        ? `+${cleanPhone}`
        : `+91${cleanPhone.slice(-10)}`;

      const res = await fetch('/api/v1/auth/otp/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phoneNumber: formattedPhone,
          otpCode: otpCode.trim(),
          challengeId,
          role: 'EMPLOYER',
          fullName: name.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Verification code rejected.');
      }

      const profile = {
        id: data.user.id,
        name: name.trim(),
        company: company.trim() || 'Individual Client',
        phone: formattedPhone,
        type,
        role: 'CUSTOMER',
        registeredAt: new Date().toISOString(),
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem('kaamsetu_accessToken', data.tokens.accessToken);
        localStorage.setItem('kaamsetu_role', 'CUSTOMER');
        localStorage.setItem('kaamsetu_user', JSON.stringify(data.user));
        localStorage.setItem('kaamsetu_customer_profile', JSON.stringify(profile));
      }

      router.push('/customer/dashboard');
    } catch (err: any) {
      setErrorMessage(err.message || 'Verification failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center gap-2 text-emerald-800 text-sm font-semibold mb-6 hover:text-emerald-900">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <div className="w-12 h-12 bg-blue-800 rounded-xl flex items-center justify-center text-white mx-auto shadow-md">
          <Building className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-center text-3xl font-extrabold text-slate-900">
          Employer / Contractor Setup
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Hire verified skilled trade professionals on demand.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm rounded-2xl border border-slate-200 sm:px-10">
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {step === 'DETAILS' ? (
            <form onSubmit={handleRequestOtp} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700">Contact Person Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Anand Sharma"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Company / Organization (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Apex Infra Projects"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Mobile Phone Number</label>
                <input
                  type="tel"
                  required
                  placeholder="10-digit mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Account Type</label>
                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                >
                  <option value="INDIVIDUAL">Homeowner / Individual</option>
                  <option value="CONTRACTOR">Independent Contractor</option>
                  <option value="ENTERPRISE">Construction / Commercial Enterprise</option>
                </select>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-800 hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isLoading ? 'Sending SMS OTP...' : 'Verify Phone Number & Register'}
              </button>

              <div className="text-center mt-4">
                <Link href="/customer/login" className="text-xs text-blue-700 font-semibold hover:underline">
                  Already have an account? Sign in
                </Link>
              </div>
            </form>
          ) : (
            <form onSubmit={handleVerifyOtp} className="space-y-5">
              <div className="text-center">
                <p className="text-xs text-slate-600 mb-2">
                  Enter the 6-digit OTP sent to <strong>{phone}</strong>
                </p>
              </div>

              <div>
                <input
                  type="text"
                  maxLength={6}
                  required
                  placeholder="• • • • • •"
                  value={otpCode}
                  onChange={(e) => setOtpCode(e.target.value.replace(/\D/g, ''))}
                  className="block w-full text-center tracking-widest text-2xl font-bold py-3 border border-slate-300 rounded-lg shadow-sm focus:ring-blue-500 focus:border-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={isLoading || otpCode.length < 6}
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-800 hover:bg-blue-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                {isLoading ? 'Verifying...' : 'Confirm OTP & Complete Setup'}
              </button>

              <div className="flex items-center justify-between text-xs text-slate-500 pt-2">
                <button
                  type="button"
                  onClick={() => setStep('DETAILS')}
                  className="hover:text-slate-800 underline"
                >
                  Change phone number
                </button>
                <span>
                  {countdown > 0 ? `Resend in ${countdown}s` : (
                    <button
                      type="button"
                      onClick={handleRequestOtp}
                      className="text-blue-700 font-semibold hover:underline"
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
