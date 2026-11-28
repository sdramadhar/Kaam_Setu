'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { UserCheck, ShieldCheck, ArrowRight, ArrowLeft } from 'lucide-react';

export default function WorkerRegisterPage() {
  const router = useRouter();
  const [phone, setPhone] = useState('');
  const [name, setName] = useState('');
  const [skill, setSkill] = useState('CARPENTRY');
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!phone || !name) return;
    setSubmitted(true);
    // Simulate persistent local profile storage for instant zero-demo session
    const profile = {
      phone,
      name,
      primarySkill: skill,
      role: 'WORKER',
      registeredAt: new Date().toISOString(),
    };
    if (typeof window !== 'undefined') {
      localStorage.setItem('kaamsetu_worker_profile', JSON.stringify(profile));
      localStorage.setItem('kaamsetu_role', 'WORKER');
    }
    setTimeout(() => {
      router.push('/worker/dashboard');
    }, 1200);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="sm:mx-auto sm:w-full sm:max-w-md">
        <Link href="/" className="flex items-center gap-2 text-emerald-800 text-sm font-semibold mb-6 hover:text-emerald-900">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <div className="w-12 h-12 bg-emerald-800 rounded-xl flex items-center justify-center text-white mx-auto shadow-md">
          <UserCheck className="w-6 h-6" />
        </div>
        <h2 className="mt-4 text-center text-3xl font-extrabold text-slate-900">
          Worker Registration
        </h2>
        <p className="mt-2 text-center text-sm text-slate-600">
          Join India's 0% commission skilled trade workforce.
        </p>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-8 px-6 shadow-sm rounded-2xl border border-slate-200 sm:px-10">
          {submitted ? (
            <div className="text-center py-6">
              <ShieldCheck className="w-12 h-12 text-emerald-600 mx-auto animate-bounce mb-3" />
              <h3 className="text-lg font-bold text-slate-900">Registration Successful!</h3>
              <p className="text-sm text-slate-600 mt-1">Configuring your personal worker workspace...</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700">Full Legal Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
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
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700">Primary Trade / Skill</label>
                <select
                  value={skill}
                  onChange={(e) => setSkill(e.target.value)}
                  className="mt-1 block w-full px-3 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-emerald-500 focus:border-emerald-500 sm:text-sm"
                >
                  <option value="CARPENTRY">Carpentry (बढ़ईगिरी / ಬಡಗಿ ಕೆಲಸ)</option>
                  <option value="ELECTRICAL">Electrical (इलेक्ट्रिकल / ಎಲೆಕ್ಟ್ರಿಕಲ್)</option>
                  <option value="PLUMBING">Plumbing (प्लंबिंग / ಕೊಳಾಯಿ ಕೆಲಸ)</option>
                  <option value="MASONRY">Masonry (राजमिस्त्री / ಮೇಸ್ತ್ರಿ ಕೆಲಸ)</option>
                  <option value="PAINTING">Painting (पेंटिंग / ಪೇಂಟಿಂಗ್)</option>
                  <option value="CLEANING">Sanitation / Cleaning (सफाई)</option>
                </select>
              </div>

              <div className="p-3 bg-emerald-50 rounded-lg border border-emerald-100 text-xs text-emerald-800">
                🔒 <strong>Zero Commission Promise:</strong> You will keep 100% of your earnings. Registration is completely free.
              </div>

              <button
                type="submit"
                className="w-full flex justify-center py-2.5 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-emerald-800 hover:bg-emerald-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-emerald-500"
              >
                Register & Enter Portal
              </button>

              <div className="text-center mt-4">
                <Link href="/worker/login" className="text-xs text-emerald-700 font-semibold hover:underline">
                  Already registered? Sign in with OTP
                </Link>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
