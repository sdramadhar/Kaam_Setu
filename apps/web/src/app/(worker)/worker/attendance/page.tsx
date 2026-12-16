'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  MapPin,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ShieldCheck,
  Navigation,
  Database,
} from 'lucide-react';
import { Badge } from '@/components/ui';
import { apiFetch, getActiveAccountKey, getStoredAccessToken } from '@/lib/api-client';
import { enqueueSyncOperation } from '@/lib/sync-engine';
import { listSyncOperations } from '@/lib/offline-db';
import { usePwa } from '@/components/pwa/PwaProvider';
import { WorkerMobileBottomNav } from '@/components/navigation/MobilePortalNav';
import { LiveOsmMap } from '@/components/maps/LiveOsmMap';

export default function WorkerAttendancePage() {
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [checkInTime, setCheckInTime] = useState<string | null>(null);
  const [checkOutTime, setCheckOutTime] = useState<string | null>(null);
  const [gpsStatus, setGpsStatus] = useState<string>('Location permission not requested yet.');
  const [coords, setCoords] = useState<{ latitude: number; longitude: number; accuracy: number } | null>(null);
  const [assignments, setAssignments] = useState<any[]>([]);
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('assign-active');
  const [isLiveSharing, setIsLiveSharing] = useState(false);
  const [liveShareStatus, setLiveShareStatus] = useState<string>('Live GPS sharing is OFF (consent required).');
  const watchIdRef = React.useRef<number | null>(null);
  const [pendingOfflineCount, setPendingOfflineCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [isError, setIsError] = useState(false);
  const { isOnline, isBackendReachable } = usePwa();

  useEffect(() => {
    listSyncOperations(getActiveAccountKey()).then((ops) => {
      setPendingOfflineCount(
        ops.filter((o) => o.type === 'ATTENDANCE_PENDING' && o.state !== 'CONFIRMED').length
      );
    });
    if (getStoredAccessToken()) {
      apiFetch<any[]>('/api/v1/bookings/me')
        .then((list) => {
          if (Array.isArray(list)) {
            const confirmed = list.filter((b) => b.assignmentId);
            setAssignments(confirmed);
            if (confirmed.length > 0 && confirmed[0].assignmentId) {
              setSelectedAssignmentId(confirmed[0].assignmentId);
            }
          }
        })
        .catch(() => {});
    }
    return () => {
      if (watchIdRef.current !== null && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
    };
  }, []);

  const captureRealGps = (): Promise<{ latitude: number; longitude: number; accuracy: number } | null> => {
    return new Promise((resolve) => {
      if (typeof window === 'undefined' || !('geolocation' in navigator)) {
        setGpsStatus('Browser geolocation unsupported. Manual supervisor review required.');
        resolve(null);
        return;
      }
      setGpsStatus('Requesting real GPS coordinates...');
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          const captured = {
            latitude: pos.coords.latitude,
            longitude: pos.coords.longitude,
            accuracy: pos.coords.accuracy,
          };
          setCoords(captured);
          setGpsStatus(
            `Lat ${captured.latitude.toFixed(4)}, Lng ${captured.longitude.toFixed(4)} (±${Math.round(captured.accuracy)}m)`
          );
          resolve(captured);
        },
        () => {
          setGpsStatus('Location permission denied. Attendance requires manual employer verification.');
          resolve(null);
        },
        { enableHighAccuracy: true, timeout: 8000 }
      );
    });
  };

  const handleCheckIn = async () => {
    setLoading(true);
    setMessage('');
    setIsError(false);

    const captured = coords || (await captureRealGps());
    if (!captured) {
      setLoading(false);
      setIsError(true);
      setMessage('Cannot verify GPS location because permission was denied or unavailable.');
      return;
    }

    if (!isOnline || !isBackendReachable) {
      await enqueueSyncOperation({
        type: 'ATTENDANCE_PENDING',
        label: 'Pending Shift Check-In Evidence',
        endpoint: '/api/v1/attendance/check-in',
        method: 'POST',
        payload: {
          assignmentId: selectedAssignmentId || 'assign-active',
          latitude: captured.latitude,
          longitude: captured.longitude,
          accuracyMeters: captured.accuracy,
        },
      });
      setPendingOfflineCount((c) => c + 1);
      setMessage(
        'Offline Mode: Check-in evidence saved locally as Pending Synchronization. It is NOT server-verified until online sync succeeds.'
      );
      setLoading(false);
      return;
    }

    try {
      await apiFetch('/api/v1/attendance/check-in', {
        method: 'POST',
        body: {
          assignmentId: selectedAssignmentId || 'assign-active',
          latitude: captured.latitude,
          longitude: captured.longitude,
        },
      });
      setIsCheckedIn(true);
      setCheckInTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setMessage('Shift Check-In confirmed by backend server.');
    } catch (err: any) {
      setIsError(true);
      setMessage(err?.message || 'Check-in rejected by server.');
    } finally {
      setLoading(false);
    }
  };

  const handleCheckOut = async () => {
    setLoading(true);
    setMessage('');
    setIsError(false);
    const captured = coords || (await captureRealGps());

    if (!isOnline || !isBackendReachable) {
      await enqueueSyncOperation({
        type: 'ATTENDANCE_PENDING',
        label: 'Pending Shift Check-Out Evidence',
        endpoint: '/api/v1/attendance/check-out',
        method: 'POST',
        payload: {
          assignmentId: selectedAssignmentId || 'assign-active',
          latitude: captured?.latitude,
          longitude: captured?.longitude,
        },
      });
      setPendingOfflineCount((c) => c + 1);
      setMessage('Offline Mode: Check-out saved locally as Pending Synchronization.');
      setLoading(false);
      return;
    }

    try {
      await apiFetch('/api/v1/attendance/check-out', {
        method: 'POST',
        body: {
          assignmentId: selectedAssignmentId || 'assign-active',
          latitude: captured?.latitude,
          longitude: captured?.longitude,
        },
      });
      setIsCheckedIn(false);
      setCheckOutTime(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
      setMessage('Shift check-out confirmed and recorded by server.');
    } catch (err: any) {
      setIsError(true);
      setMessage(err?.message || 'Check-out failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleStartLiveSharing = async () => {
    if (!selectedAssignmentId || selectedAssignmentId === 'assign-active') {
      setIsError(true);
      setMessage('Accept a confirmed booking first to activate live GPS sharing with the customer.');
      return;
    }
    setLoading(true);
    setIsError(false);
    try {
      const captured = coords || (await captureRealGps());
      if (!captured) {
        setIsError(true);
        setMessage('Location permission is required to start live GPS sharing.');
        return;
      }
      await apiFetch(`/api/v1/assignments/${selectedAssignmentId}/tracking/start`, {
        method: 'POST',
        body: { consentGranted: true, travelMode: 'TWO_WHEELER', estimatedDurationMinutes: 120 },
      });
      await apiFetch(`/api/v1/tracking/${selectedAssignmentId}/telemetry`, {
        method: 'POST',
        body: {
          latitude: captured.latitude,
          longitude: captured.longitude,
          accuracyMeters: captured.accuracy,
          recordedAt: new Date().toISOString(),
        },
      });
      setIsLiveSharing(true);
      setLiveShareStatus('Live GPS sharing ACTIVE with employer for this confirmed assignment.');
      if (typeof navigator !== 'undefined' && 'geolocation' in navigator) {
        watchIdRef.current = navigator.geolocation.watchPosition(
          (pos) => {
            const nextCoords = {
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
              accuracy: pos.coords.accuracy,
            };
            setCoords(nextCoords);
            apiFetch(`/api/v1/tracking/${selectedAssignmentId}/telemetry`, {
              method: 'POST',
              body: {
                latitude: nextCoords.latitude,
                longitude: nextCoords.longitude,
                accuracyMeters: nextCoords.accuracy,
                speedMps: pos.coords.speed ?? undefined,
                recordedAt: new Date().toISOString(),
              },
            }).catch(() => {});
          },
          () => {},
          { enableHighAccuracy: true, maximumAge: 5000 }
        );
      }
    } catch (err: any) {
      setIsError(true);
      setMessage(err?.message || 'Unable to start live tracking session.');
    } finally {
      setLoading(false);
    }
  };

  const handleStopLiveSharing = async () => {
    if (watchIdRef.current !== null && typeof navigator !== 'undefined' && 'geolocation' in navigator) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    try {
      if (selectedAssignmentId && selectedAssignmentId !== 'assign-active') {
        await apiFetch(`/api/v1/assignments/${selectedAssignmentId}/tracking/stop`, { method: 'POST' });
      }
    } catch {}
    setIsLiveSharing(false);
    setLiveShareStatus('Live GPS sharing STOPPED. Customer location access revoked.');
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
              <h1 className="text-base font-bold text-slate-900">Digital GPS Attendance</h1>
              <Badge variant={pendingOfflineCount > 0 ? 'warning' : 'emerald'} size="sm">
                {pendingOfflineCount > 0 ? `${pendingOfflineCount} Pending Sync` : 'Server Authoritative'}
              </Badge>
            </div>
            <p className="text-xs text-slate-500">Consented GPS verification • Safe offline pending evidence queue</p>
          </div>
        </div>

        <Link href="/worker/dashboard" className="text-xs text-slate-600 hover:text-slate-900 font-bold">
          Dashboard
        </Link>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-6 space-y-6">
        {message && (
          <div
            className={`p-4 rounded-2xl text-xs flex items-center gap-2 border ${
              isError
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}
          >
            {isError ? <AlertCircle className="w-4 h-4 shrink-0" /> : <CheckCircle2 className="w-4 h-4 shrink-0" />}
            <span>{message}</span>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs text-center space-y-5">
          <div className="inline-flex p-3 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800">
            <Navigation className="w-8 h-8 text-emerald-700" />
          </div>

          <div>
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Attendance State</span>
            <div className="text-2xl font-black text-slate-900 mt-1">
              {isCheckedIn ? 'CHECKED IN (ACTIVE)' : 'STANDBY'}
            </div>
            <p className="text-xs text-slate-500 mt-1 flex items-center justify-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" /> {gpsStatus}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 max-w-sm mx-auto text-xs">
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500">Check-In</span>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{checkInTime || '--:--'}</div>
            </div>
            <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
              <span className="text-slate-500">Check-Out</span>
              <div className="text-sm font-bold text-slate-900 mt-0.5">{checkOutTime || '--:--'}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={captureRealGps}
              className="px-4 py-3 bg-slate-100 hover:bg-slate-200 text-slate-800 font-bold text-xs rounded-xl"
            >
              Verify My GPS
            </button>
            {!isCheckedIn ? (
              <button
                onClick={handleCheckIn}
                disabled={loading}
                className="w-full sm:w-56 py-3 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl transition-colors shadow-xs disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'GPS Shift Check-In'}
              </button>
            ) : (
              <button
                onClick={handleCheckOut}
                disabled={loading}
                className="w-full sm:w-56 py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-colors shadow-xs disabled:opacity-50"
              >
                {loading ? 'Processing...' : 'Check-Out Shift'}
              </button>
            )}
          </div>

          {pendingOfflineCount > 0 && (
            <Link
              href="/worker/notifications"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-800 hover:underline"
            >
              <Database className="w-3.5 h-3.5" /> View {pendingOfflineCount} pending offline attendance record(s)
            </Link>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Consented Live GPS Tracking</h3>
              <p className="text-xs text-slate-500">{liveShareStatus}</p>
            </div>
            <Badge variant={isLiveSharing ? 'emerald' : 'neutral'} size="sm">
              {isLiveSharing ? 'LIVE SHARING ON' : 'OFFLINE / PRIVATE'}
            </Badge>
          </div>

          {assignments.length > 0 && (
            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">Confirmed Assignment</label>
              <select
                value={selectedAssignmentId}
                onChange={(e) => setSelectedAssignmentId(e.target.value)}
                className="w-full text-xs rounded-xl border border-slate-300 p-2.5 bg-white"
              >
                {assignments.map((b) => (
                  <option key={b.id} value={b.assignmentId}>
                    {b.job?.title || `Booking ${b.id}`} — {b.status}
                  </option>
                ))}
              </select>
            </div>
          )}

          {coords && (
            <LiveOsmMap
              center={coords}
              zoom={15}
              heightClass="h-56"
              markers={[
                {
                  id: 'worker-self',
                  latitude: coords.latitude,
                  longitude: coords.longitude,
                  label: 'Your Live GPS Position',
                  subtitle: `Accuracy ±${Math.round(coords.accuracy)}m`,
                  kind: 'live_worker',
                },
              ]}
            />
          )}

          <div className="flex flex-wrap gap-2">
            {!isLiveSharing ? (
              <button
                type="button"
                onClick={handleStartLiveSharing}
                disabled={loading || assignments.length === 0}
                className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl disabled:opacity-50"
              >
                Share Live Location With Customer
              </button>
            ) : (
              <button
                type="button"
                onClick={handleStopLiveSharing}
                className="px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl"
              >
                Stop Live Location &amp; Revoke Access
              </button>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-xs space-y-2 text-xs">
          <h3 className="font-bold text-slate-900 flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-700" /> Attendance Integrity Rules
          </h3>
          <p className="text-slate-600 leading-relaxed">
            Offline attendance records are stored locally as pending evidence and never marked server-verified until reconnected and validated by the backend.
          </p>
        </div>
      </main>

      <WorkerMobileBottomNav />
    </div>
  );
}
