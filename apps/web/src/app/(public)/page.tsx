'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Briefcase,
  ShieldCheck,
  MapPin,
  Clock,
  ArrowRight,
  Sparkles,
  Users,
  CheckCircle2,
  HelpCircle,
  Hammer,
  Zap,
  Wrench,
  Paintbrush,
  HardHat,
  Search,
  Globe,
  Phone,
  FileCheck,
  Layers,
  Award,
} from 'lucide-react';

const TRADE_CATEGORIES = [
  { name: 'Electrician (इलेक्ट्रिशियन)', icon: Zap, rate: '₹800 – ₹1,300', count: 'Standard daily rates' },
  { name: 'Plumber (प्लम्बर)', icon: Wrench, rate: '₹750 – ₹1,200', count: 'Standard daily rates' },
  { name: 'Carpenter (बढ़ई)', icon: Hammer, rate: '₹850 – ₹1,400', count: 'Standard daily rates' },
  { name: 'Painter (पेंटर)', icon: Paintbrush, rate: '₹700 – ₹1,100', count: 'Standard daily rates' },
  { name: 'Mason / Civil (राजमिस्त्री)', icon: HardHat, rate: '₹900 – ₹1,500', count: 'Standard daily rates' },
  { name: 'Deep Cleaning (सफाई कर्मी)', icon: Sparkles, rate: '₹650 – ₹950', count: 'Standard daily rates' },
];

const FAQS = [
  {
    q: 'How does Kaam Setu guarantee 0% commission for workers?',
    a: '100% of the daily wage paid by the employer goes directly to the trade worker. The platform does not deduct any percentage cut or withdrawal tax from daily livelihood earnings.',
  },
  {
    q: 'How are workers verified before booking?',
    a: 'Workers register with mobile OTP authentication and can link verified skill credentials, past worksite attendance records, and government identification on their portable Skill Passport.',
  },
  {
    q: 'What is Pessimistic Concurrency Booking?',
    a: 'Once an offer is accepted for a specific date and time, database-enforced row locks prevent any overlapping booking, eliminating double-booking conflicts and no-shows.',
  },
  {
    q: 'How does escrow protection work?',
    a: 'Employers fund the job into a secure integer-paise escrow account before work starts. Funds are released seamlessly upon QR-verified attendance and milestone completion.',
  },
];

export default function PublicHomePage() {
  const [selectedLanguage, setSelectedLanguage] = useState<'EN' | 'HI' | 'KN'>('EN');
  const [selectedCity, setSelectedCity] = useState('Bengaluru');
  const [searchQuery, setSearchQuery] = useState('');

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col font-sans overflow-x-hidden">
      {/* 1. Global Navigation Bar */}
      <header className="sticky top-0 z-50 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 lg:px-8 py-3 flex items-center justify-between shadow-xs">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-800 text-white font-extrabold text-xl flex items-center justify-center shadow-md">
            KS
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xl font-black tracking-tight text-emerald-950 leading-none">Kaam Setu</span>
              <span className="text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded-full">
                Zero Commission
              </span>
            </div>
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">काम सेतु • ಕೆಲಸ ಸೇತು</p>
          </div>
        </Link>

        {/* Desktop Links */}
        <nav className="hidden md:flex items-center gap-7 text-xs font-bold uppercase tracking-wider text-slate-600">
          <Link href="/services" className="hover:text-emerald-800 transition">Services & Trades</Link>
          <Link href="/find-workers" className="hover:text-emerald-800 transition">Find Workers</Link>
          <Link href="/how-it-works" className="hover:text-emerald-800 transition">How It Works</Link>
          <Link href="/about" className="hover:text-emerald-800 transition">About Us</Link>
          <Link href="/support" className="hover:text-emerald-800 transition">Help & Support</Link>
        </nav>

        {/* Right Controls: Language & Portals */}
        <div className="flex items-center gap-3">
          {/* Language Selector */}
          <div className="hidden sm:flex items-center gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200 text-xs font-semibold">
            <button
              onClick={() => setSelectedLanguage('EN')}
              className={`px-2 py-1 rounded ${selectedLanguage === 'EN' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600'}`}
            >
              EN
            </button>
            <button
              onClick={() => setSelectedLanguage('HI')}
              className={`px-2 py-1 rounded ${selectedLanguage === 'HI' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600'}`}
            >
              हिन्दी
            </button>
            <button
              onClick={() => setSelectedLanguage('KN')}
              className={`px-2 py-1 rounded ${selectedLanguage === 'KN' ? 'bg-white text-emerald-900 shadow-xs' : 'text-slate-600'}`}
            >
              ಕನ್ನಡ
            </button>
          </div>

          <Link
            href="/customer/login"
            className="px-3.5 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition"
          >
            Employer Portal
          </Link>
          <Link
            href="/worker/login"
            className="px-4 py-2 text-xs font-bold text-white bg-emerald-800 hover:bg-emerald-900 rounded-lg shadow-sm transition"
          >
            Worker Login
          </Link>
        </div>
      </header>

      {/* 2. Hero Section */}
      <main className="flex-1">
        <section className="bg-gradient-to-b from-emerald-50/70 via-slate-50 to-white px-4 lg:px-8 pt-16 pb-20 max-w-6xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100/90 text-emerald-950 text-xs font-bold mb-6 border border-emerald-200">
            <Sparkles className="w-3.5 h-3.5 text-emerald-700" />
            <span>
              {selectedLanguage === 'HI'
                ? 'कौशल को जोड़ना। आजीविका का निर्माण।'
                : selectedLanguage === 'KN'
                  ? 'ಕೌಶಲ್ಯಗಳನ್ನು ಬೆಸೆಯುವುದು. ಜೀವನೋಪಾಯವನ್ನು ಸೃಷ್ಟಿಸುವುದು.'
                  : 'Connecting Skills. Creating Livelihoods.'}
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-slate-900 tracking-tight max-w-4xl mx-auto leading-tight">
            {selectedLanguage === 'HI' ? (
              <>
                श्रमिकों के लिए उचित आजीविका। <br />
                <span className="text-emerald-800">आपके लिए सत्यापित कुशल कार्यबल।</span>
              </>
            ) : selectedLanguage === 'KN' ? (
              <>
                ಕಾರ್ಮಿಕರಿಗೆ ನ್ಯಾಯಯುತ ಜೀವನೋಪಾಯ. <br />
                <span className="text-emerald-800">ನಿಮಗಾಗಿ ಪರಿಶೀಲಿಸಿದ ಕುಶಲ ಕಾರ್ಯಪಡೆ.</span>
              </>
            ) : (
              <>
                Fair Livelihoods for Workers. <br />
                <span className="text-emerald-800">Verified Skilled Workforce for You.</span>
              </>
            )}
          </h1>

          <p className="mt-5 text-base sm:text-lg text-slate-600 max-w-2xl mx-auto leading-relaxed">
            {selectedLanguage === 'HI'
              ? 'भारत का समर्पित स्थानीय रोजगार पारिस्थितिकी तंत्र। श्रमिकों से 0% कमीशन, जीपीएस आधारित उपस्थिति और सुरक्षित डिजिटल भुगतान।'
              : selectedLanguage === 'KN'
                ? 'ಭಾರತದ ಸ್ಥಳೀಯ ಉದ್ಯೋಗ ವೇದಿಕೆ. ಕಾರ್ಮಿಕರಿಂದ ಶೂನ್ಯ ಕಮಿಷನ್, ಜಿಪಿಎಸ್ ಹಾಜರಾತಿ ಮತ್ತು ಸುರಕ್ಷಿತ ವೇತನ.'
                : "India's dedicated hyperlocal employment ecosystem. Zero commissions deducted from tradespeople, guaranteed tamper-proof attendance, and deterministic escrow payouts."}
          </p>

          {/* Search / Action Bar */}
          <div className="mt-8 max-w-2xl mx-auto bg-white p-2.5 rounded-2xl shadow-lg border border-slate-200 flex flex-col sm:flex-row items-center gap-2">
            <div className="flex items-center gap-2 px-3 py-2 flex-1 w-full sm:w-auto text-slate-400">
              <Search className="w-4 h-4 text-slate-500" />
              <input
                type="text"
                placeholder="Search trade (e.g. Electrician, Carpenter, Mason)..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full text-xs sm:text-sm font-medium text-slate-800 focus:outline-none"
              />
            </div>
            <div className="flex items-center gap-2 w-full sm:w-auto">
              <select
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                className="text-xs font-semibold bg-slate-50 border border-slate-200 rounded-lg px-3 py-2.5 text-slate-700"
              >
                <option value="Bengaluru">Bengaluru (ಬೆಂಗಳೂರು)</option>
                <option value="Delhi NCR">Delhi NCR (दिल्ली)</option>
                <option value="Mumbai">Mumbai (मुंबई)</option>
              </select>
              <Link
                href={`/find-workers${searchQuery ? `?q=${encodeURIComponent(searchQuery)}` : ''}`}
                className="w-full sm:w-auto px-5 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white text-xs font-bold rounded-lg shadow-sm transition whitespace-nowrap text-center"
              >
                {selectedLanguage === 'HI' ? 'श्रमिक खोजें' : selectedLanguage === 'KN' ? 'ಕಾರ್ಮಿಕರನ್ನು ಹುಡುಕಿ' : 'Find Worker'}
              </Link>
            </div>
          </div>

          {/* Direct CTA Buttons */}
          <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              href="/customer/register"
              className="w-full sm:w-auto px-6 py-3 bg-blue-800 hover:bg-blue-900 text-white text-xs font-bold rounded-xl shadow transition flex items-center justify-center gap-2"
            >
              Post Work as Employer <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/worker/register"
              className="w-full sm:w-auto px-6 py-3 bg-white hover:bg-slate-50 text-slate-800 border-2 border-emerald-800 text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-2"
            >
              Join as a Daily Trade Worker (0% Commission)
            </Link>
          </div>
        </section>

        {/* 3. Trade Categories Showcase */}
        <section className="px-4 lg:px-8 py-12 max-w-6xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-emerald-800 bg-emerald-50 px-3 py-1 rounded-full">
              Verified Trade Categories
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
              Hyperlocal Trade Skills Available on Demand
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 mt-2">
              Transparent standard daily market rates with zero broker exploitation.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {TRADE_CATEGORIES.map((cat, idx) => {
              const Icon = cat.icon;
              return (
                <div
                  key={idx}
                  className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-emerald-600 transition group flex flex-col justify-between"
                >
                  <div className="flex items-start gap-3.5">
                    <div className="w-11 h-11 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-800 group-hover:bg-emerald-800 group-hover:text-white transition">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-bold text-slate-900 text-sm group-hover:text-emerald-900 transition">
                        {cat.name}
                      </h3>
                      <p className="text-xs text-slate-500 mt-0.5">{cat.count}</p>
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">Standard Daily Rate</span>
                    <span className="font-bold text-emerald-900 bg-emerald-50/80 px-2.5 py-1 rounded">
                      {cat.rate} / day
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 4. Core Pillars & Benefits */}
        <section className="bg-slate-100/70 border-y border-slate-200 px-4 lg:px-8 py-14">
          <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">0% Worker Commission</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Workers take home 100% of their earned daily wages. No hidden platform cuts, application fees, or middleman extortion.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <Clock className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">Pessimistic Concurrency Lock</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Database-enforced calendar locks ensure workers are never double-booked across competing projects. Eliminates no-shows.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs">
              <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center mb-4">
                <FileCheck className="w-5 h-5" />
              </div>
              <h3 className="text-base font-bold text-slate-900">HMAC Attendance & Escrow</h3>
              <p className="text-xs text-slate-600 mt-2 leading-relaxed">
                Worksite check-ins are cryptographically validated using dynamic QR codes. Wage payouts are released safely in integer paise.
              </p>
            </div>
          </div>
        </section>

        {/* 5. FAQs */}
        <section className="px-4 lg:px-8 py-16 max-w-4xl mx-auto">
          <div className="text-center mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
              Transparency & FAQ
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-3">
              Frequently Asked Questions
            </h2>
          </div>

          <div className="space-y-4">
            {FAQS.map((faq, idx) => (
              <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
                <h4 className="text-sm font-bold text-slate-900 mb-2">{faq.q}</h4>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* 6. Footer */}
      <footer className="bg-slate-900 text-slate-400 px-4 lg:px-8 py-12 text-xs border-t border-slate-800">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-700 text-white font-bold flex items-center justify-center text-sm shadow">
              KS
            </div>
            <div>
              <span className="font-bold text-white text-sm">Kaam Setu</span>
              <p className="text-[11px] text-slate-500">काम सेतु • ಕೆಲಸ ಸೇತು • Connecting Skills. Creating Livelihoods.</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-6">
            <Link href="/services" className="hover:text-white transition">Services</Link>
            <Link href="/find-workers" className="hover:text-white transition">Find Workers</Link>
            <Link href="/how-it-works" className="hover:text-white transition">How It Works</Link>
            <Link href="/install" className="hover:text-white transition">Install App</Link>
            <Link href="/about" className="hover:text-white transition">About Us</Link>
            <Link href="/support" className="hover:text-white transition">Support & FAQ</Link>
            <Link href="/privacy" className="hover:text-white transition">Privacy Policy</Link>
            <Link href="/terms" className="hover:text-white transition">Terms</Link>
            <Link href="/admin/login" className="text-amber-400 font-semibold hover:text-amber-300 transition">
              Admin Access
            </Link>
          </div>
        </div>

        <div className="max-w-6xl mx-auto mt-8 pt-6 border-t border-slate-800/80 text-center text-slate-500 text-[11px]">
          &copy; {new Date().getFullYear()} Kaam Setu. All rights reserved. Built with pride for India&apos;s skilled trade workforce.
        </div>
      </footer>
    </div>
  );
}
