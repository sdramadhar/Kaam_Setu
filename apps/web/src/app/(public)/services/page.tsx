import React from 'react';
import Link from 'next/link';
import { ArrowLeft, Hammer, Wrench, Paintbrush, Zap, HardHat, Sparkles } from 'lucide-react';

const TRADE_SERVICES = [
  {
    name: 'Carpentry (बढ़ईगिरी / ಬಡಗಿ ಕೆಲಸ)',
    desc: 'Furniture fabrication, door/window fitting, modular kitchen assembly, structural framework, and repair.',
    icon: Hammer,
    rateRange: '₹750 – ₹1,200 / day',
  },
  {
    name: 'Electrical (इलेक्ट्रिकल / ಎಲೆಕ್ಟ್ರಿಕಲ್)',
    desc: 'Wiring installation, MCB maintenance, inverter setup, lighting fixtures, and industrial electrical repairs.',
    icon: Zap,
    rateRange: '₹800 – ₹1,300 / day',
  },
  {
    name: 'Plumbing (प्लंबिंग / ಕೊಳಾಯಿ ಕೆಲಸ)',
    desc: 'Pipe fitting, drainage repair, sanitary fixture mounting, water heater installation, and leak fixing.',
    icon: Wrench,
    rateRange: '₹700 – ₹1,100 / day',
  },
  {
    name: 'Masonry & Civil (राजमिस्त्री / ಮೇಸ್ತ್ರಿ ಕೆಲಸ)',
    desc: 'Bricklaying, plastering, tile setting, concrete reinforcement, wall finishing, and foundation laying.',
    icon: HardHat,
    rateRange: '₹850 – ₹1,400 / day',
  },
  {
    name: 'Painting & Polishing (पेंटिंग / ಪೇಂಟಿಂಗ್)',
    desc: 'Interior/exterior painting, waterproofing coats, putty application, wood varnishing, and metal primer.',
    icon: Paintbrush,
    rateRange: '₹700 – ₹1,100 / day',
  },
  {
    name: 'Deep Cleaning & Sanitation (सफाई / ಸ್ವಚ್ಛತೆ)',
    desc: 'Post-construction debris clearance, commercial floor scrubbing, window cleaning, and high-pressure washing.',
    icon: Sparkles,
    rateRange: '₹600 – ₹950 / day',
  },
];

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2 text-emerald-800 font-bold hover:text-emerald-900 transition-colors">
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Home</span>
          </Link>
          <div className="flex items-center gap-3">
            <Link href="/customer/login" className="text-sm font-semibold px-4 py-2 bg-emerald-800 text-white rounded-lg hover:bg-emerald-900 transition-colors">
              Book a Trade Professional
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs font-bold uppercase tracking-widest text-emerald-700 bg-emerald-100 px-3 py-1 rounded-full">
            Specialized Trades
          </span>
          <h1 className="text-4xl font-extrabold text-slate-900 mt-4 tracking-tight">
            Trades & Skill Categories
          </h1>
          <p className="text-lg text-slate-600 mt-3 max-w-2xl mx-auto">
            Transparent market rates, certified skill endorsements, and zero platform fees deducted from workers.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {TRADE_SERVICES.map((s, idx) => {
            const Icon = s.icon;
            return (
              <div key={idx} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between hover:border-emerald-500 transition-all">
                <div>
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-800 mb-4">
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="font-bold text-slate-900 text-lg mb-2">{s.name}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed mb-4">{s.desc}</p>
                </div>
                <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-medium">Standard Daily Rate</span>
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2 py-1 rounded">{s.rateRange}</span>
                </div>
              </div>
            );
          })}
        </div>

        <div className="mt-12 bg-emerald-800 text-white rounded-2xl p-8 text-center">
          <h2 className="text-2xl font-bold mb-2">Need a trade specialist for your project?</h2>
          <p className="text-emerald-100 text-sm max-w-xl mx-auto mb-6">
            Post your requirement in under 60 seconds and connect directly with available workers nearby.
          </p>
          <Link href="/customer/register" className="inline-block px-6 py-3 bg-white text-emerald-900 font-bold rounded-xl hover:bg-emerald-50 transition-colors">
            Post Work Now
          </Link>
        </div>
      </main>

      <footer className="bg-white border-t border-slate-200 py-6 text-center text-xs text-slate-500">
        &copy; {new Date().getFullYear()} Kaam Setu. All rights reserved. Connecting Skills. Creating Livelihoods.
      </footer>
    </div>
  );
}
