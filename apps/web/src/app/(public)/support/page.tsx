'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowLeft, HelpCircle, Phone, Mail, Shield, MessageSquare } from 'lucide-react';
import { Button, Card } from '@/components/ui';

export default function SupportPage() {
  const faqs = [
    {
      q: 'Does Kaam Setu take any commission from workers?',
      a: 'Zero percent (0%). Kaam Setu is built on a worker-first mission. Skilled artisans keep 100% of their daily wages.',
    },
    {
      q: 'How do customers verify workers?',
      a: 'All discoverable workers undergo mobile number verification and administrative identity screening before being visible in search.',
    },
    {
      q: 'How is worker location privacy protected?',
      a: 'Worker residences are never exposed. Public listings include a mandatory 350m–500m privacy jitter on coordinates.',
    },
    {
      q: 'How does payment escrow work?',
      a: 'Employers deposit the agreed daily wage into escrow before work begins. Payouts are released immediately upon verified work completion.',
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <header className="bg-white border-b border-slate-200 px-4 lg:px-8 py-3.5 flex items-center justify-between">
        <Link href="/" className="inline-flex items-center gap-2 text-xs font-semibold text-emerald-800 hover:text-emerald-900">
          <ArrowLeft className="w-4 h-4" /> Back to Home
        </Link>
        <span className="text-xs font-bold text-slate-500">Help & Support</span>
      </header>

      <main className="flex-1 max-w-4xl w-full mx-auto px-4 py-8 space-y-8">
        <div className="text-center max-w-xl mx-auto space-y-2">
          <h1 className="text-2xl font-black text-slate-900">Help & Support Center</h1>
          <p className="text-xs text-slate-500">
            Assistance for workers, contractors, and individual employers.
          </p>
        </div>

        {/* Contact Options */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="text-center p-5 space-y-2">
            <Mail className="w-6 h-6 text-emerald-800 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">Email Support</h3>
            <p className="text-xs text-slate-500">support@kaamsetu.in</p>
          </Card>

          <Card className="text-center p-5 space-y-2">
            <Phone className="w-6 h-6 text-blue-700 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">Helpline Desk</h3>
            <p className="text-xs text-slate-500">Available Mon–Sat, 9AM–6PM</p>
          </Card>

          <Card className="text-center p-5 space-y-2">
            <Shield className="w-6 h-6 text-amber-600 mx-auto" />
            <h3 className="text-sm font-bold text-slate-900">Trust & Safety</h3>
            <p className="text-xs text-slate-500">safety@kaamsetu.in</p>
          </Card>
        </div>

        {/* FAQ Section */}
        <div className="bg-white rounded-2xl border border-slate-200 p-6 sm:p-8 space-y-4">
          <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <HelpCircle className="w-5 h-5 text-emerald-800" /> Frequently Asked Questions
          </h2>
          <div className="divide-y divide-slate-100">
            {faqs.map((faq, i) => (
              <div key={i} className="py-3.5 space-y-1">
                <h3 className="text-xs font-bold text-slate-800">{faq.q}</h3>
                <p className="text-xs text-slate-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}
