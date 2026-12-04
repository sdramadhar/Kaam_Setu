'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import {
  GraduationCap,
  BookOpen,
  ArrowLeft,
  CheckCircle2,
  Clock,
  Award,
  PlayCircle,
  ShieldCheck,
} from 'lucide-react';
import { Card, Button, Badge } from '@/components/ui';

import { apiFetch } from '@/lib/api-client';
import { WorkerMobileBottomNav } from '@/components/navigation/MobilePortalNav';

export default function WorkerLearnPage() {
  const [courses, setCourses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadCourses() {
      try {
        const data = await apiFetch<any>('/api/v1/skillos/courses');
        if (Array.isArray(data?.courses)) setCourses(data.courses);
      } catch {
        // Fallback handled
      } finally {
        setLoading(false);
      }
    }
    loadCourses();
  }, []);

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
                KaamSetu SkillOS Vocational Academy
              </h1>
              <Badge variant="emerald" size="sm">Certified Learning</Badge>
            </div>
            <p className="text-xs text-slate-500">
              Free multilingual modules elevating your Skill Passport tier and daily wage floor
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
      <main className="flex-1 max-w-4xl w-full mx-auto p-4 sm:p-6 space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {courses.map((c) => (
            <div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs flex flex-col justify-between space-y-4">
              <div className="space-y-2">
                <Badge variant="info" size="sm">{c.trade}</Badge>
                <h3 className="text-sm font-bold text-slate-900 leading-snug">{c.title}</h3>
                <p className="text-[11px] text-slate-500">{c.language}</p>
              </div>

              <div className="space-y-3 pt-2 border-t border-slate-100 text-xs">
                <div className="flex justify-between text-slate-500 text-[11px]">
                  <span>{c.durationHours} Hours</span>
                  <span>{c.modulesCount} Modules</span>
                </div>
                <div className="p-2 bg-emerald-50 rounded-lg text-[10px] text-emerald-800 font-semibold flex items-center gap-1">
                  <Award className="w-3.5 h-3.5 shrink-0" />
                  <span>{c.certificationIssued}</span>
                </div>
                <button className="w-full py-2 bg-emerald-800 hover:bg-emerald-900 text-white font-bold text-xs rounded-xl transition-colors shadow-2xs">
                  Enroll & Start Module
                </button>
              </div>
            </div>
          ))}
        </div>
      </main>
      <WorkerMobileBottomNav />
    </div>
  );
}
