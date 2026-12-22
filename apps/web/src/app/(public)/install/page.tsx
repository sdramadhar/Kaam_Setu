'use client';

import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Smartphone, Monitor, Share, PlusSquare, CheckCircle2, ArrowLeft, Download, ShieldCheck } from 'lucide-react';

export default function InstallPwaPage() {
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [isInstalled, setIsInstalled] = useState(false);
  const [installMessage, setInstallMessage] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(display-mode: standalone)').matches || (window.navigator as any).standalone) {
      setIsInstalled(true);
    }

    const onBeforeInstall = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };
    const onAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      setInstallMessage('Kaam Setu has been installed on this device.');
    };

    window.addEventListener('beforeinstallprompt', onBeforeInstall);
    window.addEventListener('appinstalled', onAppInstalled);
    return () => {
      window.removeEventListener('beforeinstallprompt', onBeforeInstall);
      window.removeEventListener('appinstalled', onAppInstalled);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const result = await deferredPrompt.userChoice;
    if (result.outcome === 'accepted') {
      setInstallMessage('Installation started! Check your home screen or apps menu.');
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans flex flex-col">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-bold text-slate-600 hover:text-emerald-900">
          <ArrowLeft className="w-4 h-4" /> Back to Kaam Setu
        </Link>
        <span className="text-xs font-bold text-emerald-800 flex items-center gap-1">
          <ShieldCheck className="w-4 h-4" /> Progressive Web App
        </span>
      </header>

      <main className="flex-1 max-w-3xl w-full mx-auto p-4 sm:p-8 space-y-6">
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 shadow-xs space-y-4">
          <div className="flex items-center gap-4">
            <Image src="/icons/icon-192x192.png" alt="Kaam Setu Icon" width={64} height={64} className="w-16 h-16 rounded-2xl shadow-sm" />
            <div>
              <h1 className="text-xl font-black text-slate-900">Install Kaam Setu App</h1>
              <p className="text-xs text-slate-600 mt-0.5">
                Fast, lightweight offline-ready web application for Android, Desktop, and iOS browsers.
              </p>
            </div>
          </div>

          {isInstalled ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 flex items-center gap-2 font-semibold">
              <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0" />
              <span>Kaam Setu is already running in standalone installed mode on this device.</span>
            </div>
          ) : deferredPrompt ? (
            <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="text-xs text-emerald-950">
                <p className="font-bold">Direct Browser Installation Available</p>
                <p className="text-emerald-800">Install directly without visiting any app store.</p>
              </div>
              <button
                onClick={handleInstallClick}
                className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-xs shrink-0"
              >
                <Download className="w-4 h-4" /> Install App Now
              </button>
            </div>
          ) : (
            <div className="p-3 rounded-xl bg-slate-100 text-xs text-slate-600">
              Note: Direct one-click installation prompt depends on browser eligibility (Chrome / Edge). Use your platform steps below if the button is not shown. Kaam Setu is distributed directly as a PWA and is not currently listed on Google Play Store or Apple App Store.
            </div>
          )}

          {installMessage && (
            <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-semibold">
              {installMessage}
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Smartphone className="w-4 h-4 text-emerald-700" /> Android Chrome
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-600 leading-relaxed">
              <li>Open Kaam Setu in Google Chrome on Android.</li>
              <li>Tap the three-dot menu icon in the top right corner.</li>
              <li>Select <strong>Install app</strong> or <strong>Add to Home screen</strong>.</li>
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Monitor className="w-4 h-4 text-blue-700" /> Desktop Chrome / Edge
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-600 leading-relaxed">
              <li>Look for the install icon inside the browser address bar.</li>
              <li>Click <strong>Install</strong> when prompted.</li>
              <li>Launch Kaam Setu anytime from your desktop or Start menu.</li>
            </ol>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-2.5">
            <div className="flex items-center gap-2 font-bold text-slate-900 text-sm">
              <Share className="w-4 h-4 text-slate-700" /> iOS Safari (iPhone/iPad)
            </div>
            <ol className="list-decimal list-inside space-y-1.5 text-slate-600 leading-relaxed">
              <li>Open this website in Apple Safari.</li>
              <li>Tap the <strong>Share</strong> icon at the bottom bar.</li>
              <li>Scroll and tap <PlusSquare className="w-3.5 h-3.5 inline" /> <strong>Add to Home Screen</strong>.</li>
            </ol>
          </div>
        </div>
      </main>
    </div>
  );
}
