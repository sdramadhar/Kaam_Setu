'use client';

import React, { useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import {
  ShieldAlert,
  PhoneCall,
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Plus,
  Users,
  AlertTriangle,
} from 'lucide-react';
import { Badge, EmptyState } from '@/components/ui';
import { apiFetch, getStoredAccessToken } from '@/lib/api-client';
import { usePwa } from '@/components/pwa/PwaProvider';
import { WorkerMobileBottomNav } from '@/components/navigation/MobilePortalNav';

export default function WorkerSafetyPage() {
  const [sosState, setSosState] = useState<'IDLE' | 'DISPATCHING' | 'RECORDED' | 'FAILED'>('IDLE');
  const [sosMessage, setSosMessage] = useState('');
  const [contacts, setContacts] = useState<any[]>([]);
  const [contactName, setContactName] = useState('');
  const [relationship, setRelationship] = useState('Family');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [savingContact, setSavingContact] = useState(false);
  const [coords, setCoords] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
  const [geoStatus, setGeoStatus] = useState('Location not requested yet.');
  const { isOnline } = usePwa();

  const loadContacts = useCallback(async () => {
    const token = getStoredAccessToken();
    if (!token) {
      setContacts([]);
      return;
    }
    try {
      const list = await apiFetch<any[]>('/api/v1/safety/emergency-contacts');
      setContacts(Array.isArray(list) ? list : []);
    } catch {
      setContacts([]);
    }
  }, []);

  useEffect(() => {
    loadContacts();
  }, [loadContacts]);

  const requestLocation = (): Promise<{ latitude: number; longitude: number; accuracy: number } | null> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('geolocation' in navigator)) {
        setGeoStatus('Browser geolocation unavailable.');
        resolve(null);
        return;
      }
      setGeoStatus('Requesting location permission...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const captured = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          };
          setCoords(captured);
          setGeoStatus(`Location captured (±${Math.round(pos.coords.accuracy)}m accuracy)`);
          resolve(captured);
        },
        () => {
          setGeoStatus('Location permission denied or unavailable. SOS will submit without GPS coordinates.');
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 6000 }
      );
    });
  };

  const handleTriggerSos = async () => {
    if (!isOnline) {
      setSosState('FAILED');
      setSosMessage('You are offline. Platform SOS could not reach the server. Tap "Call 112" below to contact emergency services directly.');
      return;
    }
    setSosState('DISPATCHING');
    setSosMessage('');
    const currentCoords = coords || (await requestLocation());
    try {
      const res = await apiFetch<any>('/api/v1/safety/sos/trigger', {
        method: 'POST',
        body: {
          latitude: currentCoords?.latitude,
          longitude: currentCoords?.longitude,
          reason: 'WORKER_SOS_ASSISTANCE',
        },
      });
      setSosState('RECORDED');
      setSosMessage(
        `Incident recorded (#${res?.incident?.id || 'SOS'}). Note: Kaam Setu records safety incidents in-app; dial 112 directly for immediate police/medical dispatch.`
      );
    } catch (err: any) {
      setSosState('FAILED');
      setSosMessage(err?.message || 'Unable to transmit platform SOS. Dial 112 directly via phone.');
    }
  };

  const handleAddContact = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contactName.trim() || !phoneNumber.trim()) return;
    setSavingContact(true);
    try {
      const created = await apiFetch<any>('/api/v1/safety/emergency-contacts', {
        method: 'POST',
        body: {
          workerId: 'worker-me',
          contactName: contactName.trim(),
          relationship,
          phoneNumber: phoneNumber.trim(),
          preferredLanguage: 'en',
          priorityOrder: contacts.length + 1,
        },
      });
      if (created) {
        setContacts((prev) => [...prev, created]);
        setContactName('');
        setPhoneNumber('');
      }
    } catch {
      // Handled via auth requirement if guest
    } finally {
      setSavingContact(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans text-slate-900 pb-24">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 px-4 sm:px-6 py-4 flex items-center justify-between shadow-xs">
        <div className="flex items-center gap-3">
          <Link
            href="/worker/dashboard"
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 transition-colors"
          >
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-bold text-slate-900">KaamSetu Shield & Emergency SOS</h1>
              <Badge variant="error" size="sm">112 Direct Access</Badge>
            </div>
            <p className="text-xs text-slate-500">Safety incident reporting, consented location sharing & emergency dial</p>
          </div>
        </div>

        <Link href="/worker/dashboard" className="text-xs text-slate-600 hover:text-slate-900 font-bold">
          Dashboard
        </Link>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {/* Direct National Emergency Calling (Works Offline) */}
        <div className="bg-white rounded-2xl border border-red-200 p-6 sm:p-8 shadow-xs text-center space-y-5">
          <div className="inline-flex p-3.5 rounded-full bg-red-50 text-red-600">
            <ShieldAlert className="w-10 h-10" />
          </div>

          <div>
            <h2 className="text-xl font-black text-slate-900">Emergency Worksite Support</h2>
            <p className="text-xs text-slate-600 max-w-md mx-auto mt-1">
              In any physical danger, dial national emergency services immediately or log a platform safety incident.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md mx-auto">
            <a
              href="tel:112"
              className="py-3.5 px-4 bg-red-600 hover:bg-red-700 text-white font-black text-xs rounded-xl flex items-center justify-center gap-2 shadow-sm"
            >
              <PhoneCall className="w-4 h-4" /> Call National 112
            </a>
            <a
              href="tel:1091"
              className="py-3.5 px-4 bg-red-50 hover:bg-red-100 text-red-800 border border-red-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2"
            >
              <PhoneCall className="w-4 h-4" /> Women Helpline 1091
            </a>
          </div>

          <div className="border-t border-slate-100 pt-5 space-y-3">
            <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500">
              <MapPin className="w-3.5 h-3.5 text-slate-400" />
              <span>{geoStatus}</span>
              <button type="button" onClick={requestLocation} className="text-emerald-800 font-bold hover:underline">
                Share GPS
              </button>
            </div>

            <button
              onClick={handleTriggerSos}
              disabled={sosState === 'DISPATCHING'}
              className="w-full sm:w-80 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-colors mx-auto block disabled:opacity-50"
            >
              {sosState === 'DISPATCHING' ? 'Recording Safety Incident...' : 'Record Platform SOS Incident'}
            </button>

            {sosState === 'RECORDED' && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs text-emerald-900 flex items-start gap-2 text-left">
                <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                <span>{sosMessage}</span>
              </div>
            )}

            {sosState === 'FAILED' && (
              <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl text-xs text-amber-900 flex items-start gap-2 text-left">
                <AlertTriangle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                <span>{sosMessage}</span>
              </div>
            )}
          </div>
        </div>

        {/* Trusted Contacts Management */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="text-base font-bold text-slate-900">Trusted Emergency Contacts</h3>
              <p className="text-xs text-slate-500">Saved privately to your account (never shared publicly)</p>
            </div>
            <Badge variant="neutral" size="sm">{contacts.length} Saved</Badge>
          </div>

          {contacts.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No Emergency Contacts Added"
              description="Add a trusted family member or friend below. No placeholder contacts are pre-filled."
            />
          ) : (
            <div className="divide-y divide-slate-100 text-xs">
              {contacts.map((c, idx) => (
                <div key={c.id || idx} className="py-2.5 flex items-center justify-between">
                  <div>
                    <span className="font-bold text-slate-900">
                      {c.contactName} ({c.relationship})
                    </span>
                    <p className="text-slate-500">{c.phoneNumber}</p>
                  </div>
                  <Badge variant="success" size="sm">Saved</Badge>
                </div>
              ))}
            </div>
          )}

          <form onSubmit={handleAddContact} className="pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs">
            <input
              type="text"
              placeholder="Contact Name"
              value={contactName}
              onChange={(e) => setContactName(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg"
              required
            />
            <input
              type="text"
              placeholder="Relationship"
              value={relationship}
              onChange={(e) => setRelationship(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg"
            />
            <input
              type="tel"
              placeholder="+91 Mobile Number"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="px-3 py-2 border border-slate-300 rounded-lg"
              required
            />
            <button
              type="submit"
              disabled={savingContact}
              className="py-2 px-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-lg flex items-center justify-center gap-1 disabled:opacity-50"
            >
              <Plus className="w-3.5 h-3.5" /> Add Contact
            </button>
          </form>
        </div>
      </main>

      <WorkerMobileBottomNav />
    </div>
  );
}
