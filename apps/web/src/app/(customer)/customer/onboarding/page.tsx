'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Building, ArrowRight, ArrowLeft, ShieldCheck, MapPin, Briefcase } from 'lucide-react';
import { Button, Input, Card } from '@/components/ui';
import { apiFetch, extractApiErrorMessage, getStoredAccessToken } from '@/lib/api-client';

export default function CustomerOnboardingPage() {
  const router = useRouter();
  const [step, setStep] = useState<number>(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  // Customer Onboarding state
  const [name, setName] = useState('');
  const [company, setCompany] = useState('');
  const [accountType, setAccountType] = useState('INDIVIDUAL');
  const [city, setCity] = useState('Bengaluru');
  const [locality, setLocality] = useState('Indiranagar');
  const [address, setAddress] = useState('');
  const [preferredLanguage, setPreferredLanguage] = useState('en');

  const handleComplete = async () => {
    setIsLoading(true);
    setError('');

    const mappedEmployerType = accountType === 'ENTERPRISE' ? 'ENTERPRISE' : accountType === 'CONTRACTOR' ? 'CONTRACTOR' : 'INDIVIDUAL';
    const fallbackCompany = company.trim() || (mappedEmployerType === 'CONTRACTOR' ? 'Independent Contractor' : 'Individual Client');

    try {
      const token = getStoredAccessToken();
      if (token) {
        await apiFetch('/api/v1/employers/me/profile', {
          method: 'PUT',
          body: {
            fullName: name.trim() || undefined,
            companyName: company.trim() || undefined,
            employerType: mappedEmployerType,
            city,
            preferredLanguage,
          },
        });
      }

      const profile = {
        name: name.trim() || 'Valued Client',
        company: fallbackCompany,
        accountType: mappedEmployerType,
        city,
        locality,
        address,
        preferredLanguage,
        onboardingCompleted: true,
        registeredAt: new Date().toISOString(),
      };

      if (typeof window !== 'undefined') {
        localStorage.setItem('kaamsetu_customer_profile', JSON.stringify(profile));
        localStorage.setItem('kaamsetu_role', 'CUSTOMER');
      }

      router.push('/customer/dashboard');
    } catch (err: any) {
      setError(extractApiErrorMessage(err?.details || err?.message || err, err?.status));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/customer/dashboard" className="text-xs font-semibold text-blue-700 hover:text-blue-900 inline-flex items-center gap-1.5">
          <ArrowLeft className="w-4 h-4" /> Save & Exit
        </Link>
        <span className="text-xs font-bold text-slate-700">Employer & Client Onboarding</span>
        <span className="text-xs font-bold text-blue-700">Step {step} of 2</span>
      </header>

      <main className="flex-1 max-w-xl w-full mx-auto px-4 py-8">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-xl">
              {error}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Entity & Contact Profile</h2>
                <p className="text-xs text-slate-500">Configure your hiring profile for dispatch and worksite coordination.</p>
              </div>

              <Input
                label="Contact Person Name"
                placeholder="e.g. Anand Sharma"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />

              <div className="space-y-1.5 text-left">
                <label className="block text-xs font-bold text-slate-700">Account Type</label>
                <select
                  value={accountType}
                  onChange={(e) => setAccountType(e.target.value)}
                  className="w-full text-sm rounded-xl border border-slate-300 p-2.5 focus:ring-blue-600 focus:outline-none"
                >
                  <option value="INDIVIDUAL">Homeowner / Individual</option>
                  <option value="CONTRACTOR">General Contractor</option>
                  <option value="ENTERPRISE">Construction / Commercial Enterprise</option>
                </select>
              </div>

              {accountType !== 'INDIVIDUAL' && (
                <Input
                  label="Organization / Company Name"
                  placeholder="e.g. Apex Civil Infrastructure Ltd"
                  value={company}
                  onChange={(e) => setCompany(e.target.value)}
                />
              )}

              <div className="pt-4 flex justify-end">
                <Button variant="customer" size="md" onClick={() => setStep(2)}>
                  Continue to Worksite <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-4">
              <div className="border-b border-slate-100 pb-3">
                <h2 className="text-base font-bold text-slate-900">Primary Location & Worksite</h2>
                <p className="text-xs text-slate-500">Default dispatch coordinates for local worker matching.</p>
              </div>

              <Input
                label="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
              />

              <Input
                label="Locality / Neighborhood"
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
              />

              <Input
                label="Complete Street Address (Optional)"
                placeholder="Building, street, landmark"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
              />

              <div className="pt-4 flex items-center justify-between">
                <Button variant="outline" size="sm" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button variant="customer" size="md" isLoading={isLoading} onClick={handleComplete}>
                  Complete Setup & Enter Command Center
                </Button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
