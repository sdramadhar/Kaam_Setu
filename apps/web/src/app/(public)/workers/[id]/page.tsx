'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Briefcase, Calendar, CheckCircle2 } from 'lucide-react';
import { Button, Badge } from '@/components/ui';

export default function WorkerProfileViewPage({ params }: { params: { id: string } }) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/find-workers" className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 hover:text-emerald-900">
          <ArrowLeft className="w-4 h-4" /> Back to Directory
        </Link>
        <span className="text-xs font-bold text-slate-500">Public Worker Profile</span>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 py-8 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4">
            <div className="w-20 h-20 rounded-2xl bg-emerald-800 text-white font-bold text-2xl flex items-center justify-center shadow-md">
              KS
            </div>
            <div className="text-center sm:text-left flex-1">
              <div className="flex items-center justify-center sm:justify-start gap-2">
                <h1 className="text-xl font-black text-slate-900">Verified Skilled Artisan</h1>
                <Badge variant="success" icon={ShieldCheck}>
                  Verified
                </Badge>
              </div>
              <p className="text-xs font-semibold text-emerald-800 mt-0.5">Primary Trade: Skilled Artisan</p>
              <p className="text-xs text-slate-500 mt-2">
                Privacy Protection Active: Exact phone number and home address are withheld until mutually agreed work booking.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-t border-b border-slate-100 py-4 text-xs text-slate-700">
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px]">Verification Status</p>
              <p className="font-semibold text-emerald-800 mt-1 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> KYC & Skill Authenticated
              </p>
            </div>
            <div>
              <p className="text-slate-400 uppercase font-bold text-[10px]">Marketplace Terms</p>
              <p className="font-semibold text-slate-800 mt-1">0% Commission • Escrow Guaranteed</p>
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Request Work Booking</h2>
            <p className="text-xs text-slate-500 leading-relaxed">
              To hire this worker or schedule a worksite assessment, sign in to your Employer Account. Bookings are backed by deterministic capacity locks and FinOS escrow.
            </p>
            <div className="pt-2 flex flex-col sm:flex-row gap-3">
              <Link href="/customer/login" className="w-full sm:w-auto">
                <Button variant="customer" size="md" className="w-full">
                  Sign In to Request Booking
                </Button>
              </Link>
              <Link href="/customer/register" className="w-full sm:w-auto">
                <Button variant="outline" size="md" className="w-full">
                  Create Employer Account
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
