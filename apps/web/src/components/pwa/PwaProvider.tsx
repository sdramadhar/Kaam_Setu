'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { WifiOff, RefreshCw, Download, X, Sparkles, Database } from 'lucide-react';
import { checkBackendReachable, getActiveAccountKey } from '@/lib/api-client';
import { listSyncOperations, QueuedSyncOperation } from '@/lib/offline-db';
import { processSyncQueue } from '@/lib/sync-engine';
import { getStoredLanguage, SupportedLang, t } from '@/lib/i18n';

interface PwaContextValue {
  isOnline: boolean;
  isBackendReachable: boolean;
  lowDataMode: boolean;
  setLowDataMode: (v: boolean) => void;
  pendingSyncCount: number;
  isSyncing: boolean;
  triggerSync: () => Promise<void>;
  canInstall: boolean;
  isInstalled: boolean;
  promptInstall: () => Promise<void>;
  lang: SupportedLang;
}

const PwaContext = createContext<PwaContextValue>({
  isOnline: true,
  isBackendReachable: true,
  lowDataMode: false,
  setLowDataMode: () => {},
  pendingSyncCount: 0,
  isSyncing: false,
  triggerSync: async () => {},
  canInstall: false,
  isInstalled: false,
  promptInstall: async () => {},
  lang: 'en',
});

export function usePwa() {
  return useContext(PwaContext);
}

export function PwaProvider({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isAuthRoute =
    pathname?.includes('/register') ||
    pathname?.includes('/login');
  const [isOnline, setIsOnline] = useState(true);
  const [isBackendReachable, setIsBackendReachable] = useState(true);
  const [lowDataMode, setLowDataModeState] = useState(false);
  const [pendingOps, setPendingOps] = useState<QueuedSyncOperation[]>([]);
  const [isSyncing, setIsSyncing] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installDismissed, setInstallDismissed] = useState(true);
  const [waitingWorker, setWaitingWorker] = useState<ServiceWorker | null>(null);
  const [lang, setLang] = useState<SupportedLang>('en');

  const refreshQueue = useCallback(async () => {
    const accountKey = getActiveAccountKey();
    const ops = await listSyncOperations(accountKey);
    setPendingOps(ops.filter((o) => o.state !== 'CONFIRMED' && o.state !== 'CANCELLED'));
  }, []);

  const verifyConnectivity = useCallback(async () => {
    if (typeof window === 'undefined') return;
    const browserOnline = navigator.onLine;
    setIsOnline(browserOnline);
    if (!browserOnline) {
      setIsBackendReachable(false);
      return;
    }
    const ok = await checkBackendReachable();
    setIsBackendReachable(ok);
  }, []);

  const triggerSync = useCallback(async () => {
    if (isSyncing) return;
    setIsSyncing(true);
    try {
      await processSyncQueue(true);
      await refreshQueue();
    } finally {
      setIsSyncing(false);
    }
  }, [isSyncing, refreshQueue]);

  useEffect(() => {
    if (typeof window === 'undefined') return;

    setLang(getStoredLanguage());
    const savedLowData = localStorage.getItem('kaamsetu_low_data');
    const connSaveData = (navigator as any).connection?.saveData;
    if (savedLowData === '1' || (!savedLowData && connSaveData)) {
      setLowDataModeState(true);
    }

    const dismissed = localStorage.getItem('kaamsetu_install_dismissed') === '1';
    setInstallDismissed(dismissed);

    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }

    // Register Service Worker safely
    if ('serviceWorker' in navigator && process.env.NODE_ENV === 'production') {
      navigator.serviceWorker
        .register('/sw.js', { scope: '/' })
        .then((reg) => {
          if (reg.waiting) {
            setWaitingWorker(reg.waiting);
          }
          reg.addEventListener('updatefound', () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                setWaitingWorker(newWorker);
              }
            });
          });
        })
        .catch(() => {
          // Graceful fallback if SW registration is unavailable
        });

      navigator.serviceWorker.addEventListener('message', (event) => {
        if (event.data?.type === 'TRIGGER_SYNC_QUEUE') {
          triggerSync();
        }
      });
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
    };
    const onOnline = async () => {
      await verifyConnectivity();
      await triggerSync();
    };
    const onOffline = () => {
      setIsOnline(false);
      setIsBackendReachable(false);
    };
    const onSyncUpdated = () => {
      refreshQueue();
    };
    const onLangChanged = (e: any) => {
      setLang(e?.detail || getStoredLanguage());
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('kaamsetu:sync-updated', onSyncUpdated);
    window.addEventListener('kaamsetu:lang-changed', onLangChanged);

    verifyConnectivity();
    refreshQueue();

    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('kaamsetu:sync-updated', onSyncUpdated);
      window.removeEventListener('kaamsetu:lang-changed', onLangChanged);
    };
  }, [refreshQueue, triggerSync, verifyConnectivity]);

  const setLowDataMode = (v: boolean) => {
    setLowDataModeState(v);
    if (typeof window !== 'undefined') {
      localStorage.setItem('kaamsetu_low_data', v ? '1' : '0');
    }
  };

  const promptInstall = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    await deferredPrompt.userChoice;
    setDeferredPrompt(null);
  };

  const dismissInstall = () => {
    setInstallDismissed(true);
    if (typeof window !== 'undefined') {
      localStorage.setItem('kaamsetu_install_dismissed', '1');
    }
  };

  const applyUpdate = () => {
    if (!waitingWorker) return;
    waitingWorker.postMessage({ type: 'SKIP_WAITING' });
    setWaitingWorker(null);
    window.location.reload();
  };

  return (
    <PwaContext.Provider
      value={{
        isOnline,
        isBackendReachable,
        lowDataMode,
        setLowDataMode,
        pendingSyncCount: pendingOps.length,
        isSyncing,
        triggerSync,
        canInstall: Boolean(deferredPrompt),
        isInstalled,
        promptInstall,
        lang,
      }}
    >
      {/* Network / Backend Reachability Banner */}
      {(!isOnline || !isBackendReachable) && (
        <div
          role="status"
          className="bg-amber-950 text-amber-100 text-xs px-4 py-2 flex flex-wrap items-center justify-between gap-2 z-50 border-b border-amber-800"
        >
          <div className="flex items-center gap-2">
            <WifiOff className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{!isOnline ? t('offlineBanner', lang) : t('backendUnavailable', lang)}</span>
          </div>
          <button
            onClick={verifyConnectivity}
            className="px-2.5 py-1 bg-amber-800 hover:bg-amber-700 text-white rounded-lg font-bold text-[11px] flex items-center gap-1"
          >
            <RefreshCw className="w-3 h-3" /> Retry
          </button>
        </div>
      )}

      {/* Controlled Service Worker Update Banner */}
      {waitingWorker && (
        <div className="bg-emerald-950 text-emerald-50 text-xs px-4 py-2 flex items-center justify-between gap-3 z-50 border-b border-emerald-800">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" />
            <span>{t('updateAvailable', lang)}</span>
          </div>
          <button
            onClick={applyUpdate}
            className="px-3 py-1 bg-amber-400 text-emerald-950 font-bold rounded-lg text-[11px] hover:bg-amber-300"
          >
            {t('updateNow', lang)}
          </button>
        </div>
      )}

      {/* Pending Offline Sync Indicator Bar */}
      {pendingOps.length > 0 && isOnline && isBackendReachable && (
        <div className="bg-blue-950 text-blue-50 text-xs px-4 py-1.5 flex items-center justify-between gap-3 z-40">
          <div className="flex items-center gap-2">
            <Database className="w-3.5 h-3.5 text-blue-300" />
            <span>
              {pendingOps.length} offline draft(s) awaiting server confirmation
            </span>
          </div>
          <button
            onClick={triggerSync}
            disabled={isSyncing}
            className="px-2.5 py-1 bg-blue-700 hover:bg-blue-600 text-white rounded-lg font-bold text-[11px] flex items-center gap-1 disabled:opacity-50"
          >
            <RefreshCw className={`w-3 h-3 ${isSyncing ? 'animate-spin' : ''}`} />
            {t('syncNow', lang)}
          </button>
        </div>
      )}

      {children}

      {/* Non-intrusive Dismissible Install Banner when browser reports eligibility */}
      {deferredPrompt && !isInstalled && !installDismissed && !isAuthRoute && (
        <div className="fixed bottom-16 md:bottom-4 right-4 left-4 md:left-auto md:w-80 bg-white border border-emerald-200 rounded-2xl shadow-xl p-4 z-50 flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <Image src="/icons/icon-192x192.png" alt="Kaam Setu" width={40} height={40} className="w-10 h-10 rounded-xl shrink-0" />
            <div className="text-xs">
              <p className="font-bold text-slate-900">Install Kaam Setu App</p>
              <p className="text-slate-500 text-[11px] mt-0.5">Faster offline access & job alerts.</p>
              <div className="flex items-center gap-2 mt-2">
                <button
                  onClick={promptInstall}
                  className="px-3 py-1 bg-emerald-800 text-white font-bold rounded-lg text-[11px] flex items-center gap-1"
                >
                  <Download className="w-3 h-3" /> Install
                </button>
                <Link href="/install" className="text-[11px] font-semibold text-emerald-800 hover:underline">
                  Guide
                </Link>
              </div>
            </div>
          </div>
          <button onClick={dismissInstall} aria-label="Dismiss install prompt" className="text-slate-400 hover:text-slate-700">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </PwaContext.Provider>
  );
}
