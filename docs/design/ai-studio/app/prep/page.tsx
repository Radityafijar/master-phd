'use client';

import React from 'react';
import Link from 'next/link';
import { AlertCircle, ArrowRight, BookOpen, Clock, TrendingUp } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { LoadingSkeleton, PageHeader, ViewerReadOnlyNotice } from '@/components/ui/CommonUI';

export default function PrepModulesPage() {
  const { state, hydrated, isOwner } = useApp();

  if (!hydrated) return <LoadingSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Modul Persiapan Belajar"
        description="Kelola 8 modul persiapan (IELTS Academic, TOEFL iBT, GRE General, SOP, Research Proposal, LoR, Supervisor Outreach, LPDP) beserta checklist, log sesi, dan grafik tren tryout."
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Persiapan Belajar" />}

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        {state.prepModules.map((mod) => {
          const doneChecks = mod.checklist.filter((c) => c.done).length;
          const totalChecks = mod.checklist.length;
          const pct = totalChecks === 0 ? 0 : Math.round((doneChecks / totalChecks) * 100);
          const sessions = state.studySessions.filter((s) => s.moduleId === mod.id);
          const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
          const tests = state.mockTests
            .filter((t) => t.moduleId === mod.id)
            .sort((a, b) => a.date.localeCompare(b.date));
          const latestTest = tests[tests.length - 1];

          return (
            <article
              key={mod.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-indigo-300 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs font-medium text-indigo-600">{mod.category}</div>
                    <h2 className="text-base font-bold text-slate-900 mt-0.5">{mod.title}</h2>
                  </div>
                  <BookOpen className="w-4 h-4 text-slate-400 shrink-0" />
                </div>

                <p className="text-xs text-slate-600 leading-relaxed">{mod.targetSummary}</p>

                {mod.requiredByPrograms && mod.requiredByPrograms.length > 0 && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50/70 p-2.5 text-[11px] text-amber-900 space-y-1">
                    <div className="font-semibold flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span>Program yang mewajibkan / merekomendasikan GRE:</span>
                    </div>
                    <ul className="list-disc pl-4 space-y-0.5 text-amber-800">
                      {mod.requiredByPrograms.map((prog) => (
                        <li key={prog}>{prog}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-500">Progres Checklist</span>
                    <span className="font-mono font-semibold tabular-nums text-slate-900">
                      {doneChecks}/{totalChecks} ({pct}%)
                    </span>
                  </div>
                  <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div className="h-full bg-indigo-600 rounded-full" style={{ width: `${pct}%` }} />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5 pt-1 text-xs">
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <div className="text-slate-500 flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      <span>Log Belajar</span>
                    </div>
                    <div className="font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                      {(totalMinutes / 60).toFixed(1)} jam
                    </div>
                  </div>
                  <div className="rounded-lg bg-slate-50 p-2.5">
                    <div className="text-slate-500 flex items-center gap-1">
                      <TrendingUp className="w-3 h-3" />
                      <span>Tryout Terakhir</span>
                    </div>
                    <div className="font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                      {latestTest ? latestTest.overall : 'Belum ada'}
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className="text-xs text-slate-500 font-mono tabular-nums">
                  Target {mod.weeklyHoursTarget} jam/mgg
                </span>
                <Link
                  href={`/prep/${mod.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <span>Buka Modul</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
