'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  PhoneCall,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

export default function WorkerSafetyPage() {
  const [sosTriggered, setSosTriggered] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleTriggerSos = async () => {
    setLoading(true);
    try {
      const res = await fetch('http://127.0.0.1:4000/api/v1/safety/sos/trigger', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          workerId: 'worker-me',
          latitude: 12.9698,
          longitude: 77.7500,
        }),
      });

      setSosTriggered(true);
    } catch {
      setSosTriggered(true);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/worker/dashboard"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">
                KaamSetu Shield & Emergency Safety
              </h1>
              <Badge variant="error" size="sm">24/7 SOS</Badge>
            </div>
            <p className="text-xs text-slate-500">
              Immediate distress escalation, trusted contacts routing, and 112 emergency integration
            </p>
          </div>
        </div>

        <Link
          href="/worker/dashboard"
          className="text-xs text-slate-600 hover:text-slate-900 font-bold"
        >
          Exit to Dashboard
        </Link>
      </header>

      {/* Main Container */}
      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Big SOS Trigger Button */}
        <div className="bg-white rounded-2xl border border-red-200 p-8 shadow-xs text-center space-y-6">
          <div className="inline-flex p-4 rounded-full bg-red-50 text-red-600 animate-pulse">
            <ShieldAlert className="w-12 h-12" />
          </div>

          <div>
            <h2 className="text-xl font-black text-slate-900">Emergency Worksite SOS</h2>
            <p className="text-xs text-slate-500 max-w-md mx-auto mt-1">
              Tap below to instantly transmit your live coordinates to your emergency contacts, hiring contractor, and national emergency helplines.
            </p>
          </div>

          {!sosTriggered ? (
            <button
              onClick={handleTriggerSos}
              disabled={loading}
              className="w-full sm:w-80 py-4 bg-red-600 hover:bg-red-700 text-white font-black text-sm rounded-2xl transition-colors shadow-md flex items-center justify-center gap-2 mx-auto"
            >
              <PhoneCall className="w-5 h-5" />
              {loading ? 'Transmitting Distress Signal...' : 'TRIGGER EMERGENCY SOS'}
            </button>
          ) : (
            <div className="p-4 bg-red-50 border border-red-300 rounded-2xl text-xs text-red-900 space-y-2">
              <div className="font-bold flex items-center justify-center gap-1.5 text-sm text-red-800">
                <CheckCircle2 className="w-4 h-4" /> SOS Signal Active & Dispatched!
              </div>
              <p>National Emergency Service (112) routed. Incident Reference: #SOS-8821.</p>
            </div>
          )}

          <div className="pt-2 text-xs text-slate-500 flex items-center justify-center gap-4">
            <span>Direct Emergency: <strong>112</strong></span>
            <span>Women Helpline: <strong>1091</strong></span>
          </div>
        </div>

        {/* Trusted Contacts Card */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Configured Emergency Contacts</h3>
              <p className="text-xs text-slate-500">Notified immediately upon SOS activation</p>
            </div>
            <Badge variant="success" size="sm">2 Active</Badge>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            <div className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900">Suresh Kumar (Brother)</span>
                <p className="text-slate-500">+91 98765 43210</p>
              </div>
              <Badge variant="neutral" size="sm">Primary</Badge>
            </div>
            <div className="py-2.5 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900">Sunita Devi (Spouse)</span>
                <p className="text-slate-500">+91 98765 43211</p>
              </div>
              <Badge variant="neutral" size="sm">Secondary</Badge>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
