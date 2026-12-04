'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Home,
  Briefcase,
  MessageSquare,
  DollarSign,
  Menu,
  X,
  MapPin,
  FileText,
  Sparkles,
  GraduationCap,
  ShieldAlert,
  HeartHandshake,
  Bell,
  Download,
  RefreshCw,
  LogOut,
  Users,
  Plus,
  Search,
  Database,
} from 'lucide-react';
import { clearAccountOfflineData } from '@/lib/offline-db';
import { getActiveAccountKey } from '@/lib/api-client';
import { usePwa } from '@/components/pwa/PwaProvider';
import { setStoredLanguage, t } from '@/lib/i18n';

export function WorkerMobileBottomNav() {
  const pathname = usePathname();
  const router = useRouter();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const { pendingSyncCount, lowDataMode, setLowDataMode, lang } = usePwa();

  const handleLogout = async () => {
    const accountKey = getActiveAccountKey();
    await clearAccountOfflineData(accountKey);
    if (typeof window !== 'undefined') {
      localStorage.removeItem('kaamsetu_accessToken');
      localStorage.removeItem('kaamsetu_role');
      localStorage.removeItem('kaamsetu_user');
      localStorage.removeItem('kaamsetu_worker_profile');
    }
    setDrawerOpen(false);
    router.push('/worker/login');
  };

  const secondaryLinks = [
    { href: '/worker/onboarding', label: 'Skill Passport & Profile', icon: Users },
    { href: '/worker/attendance', label: t('attendance', lang), icon: MapPin },
    { href: '/worker/agreements', label: t('agreements', lang), icon: FileText },
    { href: '/worker/copilot', label: t('copilot', lang), icon: Sparkles },
    { href: '/worker/learn', label: t('learn', lang), icon: GraduationCap },
    { href: '/worker/welfare', label: t('welfare', lang), icon: HeartHandshake },
    { href: '/worker/safety', label: t('safety', lang), icon: ShieldAlert },
    { href: '/worker/notifications', label: `${t('notifications', lang)}${pendingSyncCount > 0 ? ` (${pendingSyncCount})` : ''}`, icon: Bell },
    { href: '/install', label: t('installApp', lang), icon: Download },
    { href: '/support', label: 'Help & Support', icon: MessageSquare },
  ];

  return (
    <>
      <nav
        aria-label="Worker Mobile Navigation"
        className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around py-2 px-1 z-40 shadow-lg text-[10px] font-bold text-slate-600"
      >
        <Link
          href="/worker/dashboard"
          className={`flex flex-col items-center gap-0.5 min-w-[52px] py-1 rounded-lg ${
            pathname === '/worker/dashboard' ? 'text-emerald-800 bg-emerald-50/80' : ''
          }`}
        >
          <Home className="w-4 h-4" />
          <span>{t('home', lang)}</span>
        </Link>

        <Link
          href="/worker/copilot"
          className={`flex flex-col items-center gap-0.5 min-w-[52px] py-1 rounded-lg ${
            pathname?.startsWith('/worker/copilot') ? 'text-emerald-800 bg-emerald-50/80' : ''
          }`}
        >
          <Sparkles className="w-4 h-4" />
          <span>{t('copilot', lang)}</span>
        </Link>

        <Link
          href="/worker/messages"
          className={`flex flex-col items-center gap-0.5 min-w-[52px] py-1 rounded-lg ${
            pathname?.startsWith('/worker/messages') ? 'text-emerald-800 bg-emerald-50/80' : ''
          }`}
        >
          <MessageSquare className="w-4 h-4" />
          <span>{t('messages', lang)}</span>
        </Link>

        <Link
          href="/worker/earnings"
          className={`flex flex-col items-center gap-0.5 min-w-[52px] py-1 rounded-lg ${
            pathname?.startsWith('/worker/earnings') ? 'text-emerald-800 bg-emerald-50/80' : ''
          }`}
        >
          <DollarSign className="w-4 h-4" />
          <span>{t('earnings', lang)}</span>
        </Link>

        <button
          type="button"
          onClick={() => setDrawerOpen(true)}
          className="flex flex-col items-center gap-0.5 min-w-[52px] py-1 rounded-lg relative"
          aria-label="Open More Navigation"
        >
          <Menu className="w-4 h-4" />
          <span>{t('more', lang)}</span>
          {pendingSyncCount > 0 && (
            <span className="absolute top-0.5 right-2 w-2 h-2 rounded-full bg-amber-500" />
          )}
        </button>
      </nav>

      {/* Overflow Sheet */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-end md:hidden">
          <div className="bg-white w-full rounded-t-3xl p-5 max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-sm font-black text-slate-900">Worker Portal Menu</h2>
                <p className="text-[11px] text-slate-500">Access Passport, Safety, Sync & Settings</p>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                aria-label="Close menu"
                className="p-2 rounded-xl bg-slate-100 text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Language + Low Data controls */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs">
              <div className="flex items-center gap-1">
                {(['en', 'hi', 'kn'] as const).map((l) => (
                  <button
                    key={l}
                    onClick={() => setStoredLanguage(l)}
                    className={`px-2.5 py-1 rounded-lg font-bold ${
                      lang === l ? 'bg-emerald-800 text-white' : 'bg-white text-slate-700 border border-slate-200'
                    }`}
                  >
                    {l === 'en' ? 'EN' : l === 'hi' ? 'हिन्दी' : 'ಕನ್ನಡ'}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setLowDataMode(!lowDataMode)}
                className={`px-2.5 py-1 rounded-lg font-bold flex items-center gap-1 ${
                  lowDataMode ? 'bg-amber-100 text-amber-900 border border-amber-300' : 'bg-white text-slate-700 border border-slate-200'
                }`}
              >
                <Database className="w-3 h-3" /> {lowDataMode ? 'Low Data: ON' : 'Low Data: OFF'}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {secondaryLinks.map((item) => {
                const Icon = item.icon;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setDrawerOpen(false)}
                    className="p-3 rounded-xl border border-slate-200 bg-white hover:bg-emerald-50 flex items-center gap-2 font-semibold text-slate-800"
                  >
                    <Icon className="w-4 h-4 text-emerald-700 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                );
              })}
            </div>

            <button
              onClick={handleLogout}
              className="w-full py-3 rounded-xl bg-red-50 text-red-700 border border-red-200 font-bold text-xs flex items-center justify-center gap-2"
            >
              <LogOut className="w-4 h-4" /> Logout & Clear Local Cache
            </button>
          </div>
        </div>
      )}
    </>
  );
}

export function CustomerMobileBottomNav() {
  const pathname = usePathname();
  return (
    <nav
      aria-label="Customer Mobile Navigation"
      className="md:hidden fixed bottom-0 left-0 right-0 bg-white border-t border-slate-200 flex items-center justify-around py-2 px-1 z-40 shadow-lg text-[10px] font-bold text-slate-600"
    >
      <Link
        href="/customer/dashboard"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg ${
          pathname === '/customer/dashboard' ? 'text-blue-800 bg-blue-50' : ''
        }`}
      >
        <Home className="w-4 h-4" />
        <span>Dashboard</span>
      </Link>
      <Link
        href="/find-workers"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg ${
          pathname === '/find-workers' ? 'text-blue-800 bg-blue-50' : ''
        }`}
      >
        <Search className="w-4 h-4" />
        <span>Workers</span>
      </Link>
      <Link
        href="/customer/bookings/new"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg ${
          pathname === '/customer/bookings/new' ? 'text-blue-800 bg-blue-50' : ''
        }`}
      >
        <Plus className="w-4 h-4" />
        <span>Book</span>
      </Link>
      <Link
        href="/customer/crew-builder"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg ${
          pathname === '/customer/crew-builder' ? 'text-blue-800 bg-blue-50' : ''
        }`}
      >
        <Users className="w-4 h-4" />
        <span>Crew</span>
      </Link>
      <Link
        href="/customer/notifications"
        className={`flex flex-col items-center gap-0.5 py-1 px-2 rounded-lg ${
          pathname === '/customer/notifications' ? 'text-blue-800 bg-blue-50' : ''
        }`}
      >
        <Bell className="w-4 h-4" />
        <span>Alerts</span>
      </Link>
    </nav>
  );
}
