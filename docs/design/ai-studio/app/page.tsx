'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  CalendarClock,
  CheckCircle2,
  FileCheck2,
  Kanban,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import {
  computeDocumentProgress,
  computeTaskProgress,
  daysUntilDate,
  evaluateIeltsReadiness,
  formatDateWIB,
} from '@/lib/domain';
import {
  EstimateBadge,
  LoadingSkeleton,
  PageHeader,
  PendingReviewBadge,
  TierBadge,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import { ThemedCheckbox } from '@/components/ui/FormControls';

export default function DashboardPage() {
  const { state, hydrated, isOwner, toggleAlertFlag } = useApp();

  const upcomingDeadlines = useMemo(() => {
    return [...state.deadlines]
      .filter((d) => d.windowTag !== 'DEPRIORITIZED_EARLY_2027')
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [state.deadlines]);

  const nearestDeadline = upcomingDeadlines[0] ?? null;
  const taskProgress = useMemo(() => computeTaskProgress(state.tasks), [state.tasks]);
  const docProgress = useMemo(() => computeDocumentProgress(state.documents), [state.documents]);
  const ieltsReadiness = useMemo(() => evaluateIeltsReadiness(state.mockTests), [state.mockTests]);
  const pendingReviewCount = useMemo(
    () => state.reviewItems.filter((r) => r.status === 'PENDING_REVIEW').length,
    [state.reviewItems],
  );

  const activeTasks = useMemo(
    () => state.tasks.filter((t) => t.column === 'In Progress' || t.column === 'To Do' || t.column === 'Blocked').slice(0, 5),
    [state.tasks],
  );

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  const daysLeft = nearestDeadline ? daysUntilDate(nearestDeadline.date) : null;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Ringkasan Studi S2/S3 — Raditya"
        description="Jendela target mulai studi pertengahan 2027 hingga Fall 2028 (WIB). Prioritas utama: KAUST, Timur Tengah, Australia, dan Eropa."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/programs"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <span>Jelajahi Program</span>
            </Link>
            {isOwner && (
              <Link
                href="/tasks/board"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Buka Kanban</span>
              </Link>
            )}
          </div>
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Ringkasan" />}

      {/* Focal Anchor: Nearest Deadline Countdown Hero */}
      {nearestDeadline && (
        <section className="rounded-2xl border border-indigo-200/80 bg-white p-5 sm:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span className="font-semibold text-indigo-700">Deadline Terdekat (Jendela Aktif)</span>
              <span aria-hidden="true">·</span>
              <span>{nearestDeadline.category}</span>
              {nearestDeadline.isEstimated && <EstimateBadge label="Estimasi Siklus Lalu" />}
              {nearestDeadline.isPrerequisite && (
                <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                  Prasyarat
                </span>
              )}
            </div>
            <h2 className="text-xl font-bold text-slate-900">{nearestDeadline.title}</h2>
            <p className="text-sm text-slate-600">
              Batas akhir:{' '}
              <span className="font-mono font-semibold tabular-nums text-slate-900">
                {formatDateWIB(nearestDeadline.date)}
              </span>{' '}
              (WIB) — {nearestDeadline.basis}
            </p>
          </div>
          <div className="flex items-center gap-4 shrink-0">
            <div className="rounded-xl border border-slate-200 bg-slate-50 px-5 py-3 text-center min-w-[128px]">
              <div className="text-3xl font-bold font-mono tabular-nums text-indigo-700">
                {daysLeft !== null && daysLeft >= 0 ? `H-${daysLeft}` : 'Lewat'}
              </div>
              <div className="text-[11px] font-medium text-slate-500 mt-0.5">Hari Tersisa (WIB)</div>
            </div>
            <Link
              href="/calendar"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
            >
              <span>Lihat Kalender</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </section>
      )}

      {/* 4-Column KPI Row */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium">Progres Tugas</span>
            <Kanban className="w-4 h-4 text-indigo-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {taskProgress.percent}%
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums">
              {taskProgress.done}/{taskProgress.total} selesai
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-indigo-600 rounded-full"
              style={{ width: `${taskProgress.percent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium">Progres Dokumen</span>
            <FileCheck2 className="w-4 h-4 text-emerald-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {docProgress.percent}%
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums">
              {docProgress.ready}/{docProgress.total} siap/verif
            </div>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden">
            <div
              className="h-full bg-emerald-600 rounded-full"
              style={{ width: `${docProgress.percent}%` }}
            />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium">IELTS Academic (Tryout)</span>
            <BookOpen className="w-4 h-4 text-blue-600" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {ieltsReadiness.latestOverall ? ieltsReadiness.latestOverall.toFixed(1) : '—'}
              <span className="text-sm font-normal text-slate-400"> / 7.0</span>
            </div>
            <span className="text-xs font-medium text-amber-700">
              {ieltsReadiness.isReady
                ? 'Memenuhi target'
                : `Kurang: ${ieltsReadiness.weakBands.join(', ')}`}
            </span>
          </div>
          <div className="text-xs text-slate-500">Target min 6.5 di setiap band</div>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span className="font-medium">Review Queue Worker</span>
            <ShieldCheck className="w-4 h-4 text-orange-500" />
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-2xl font-bold font-mono tabular-nums text-slate-900">
              {pendingReviewCount}
            </div>
            {pendingReviewCount > 0 ? (
              <PendingReviewBadge label="Perlu Tinjauan" />
            ) : (
              <span className="text-xs font-medium text-emerald-700">Semua bersih</span>
            )}
          </div>
          {isOwner ? (
            <Link
              href="/review"
              className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              <span>Buka Antrean Review</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          ) : (
            <div className="text-xs text-slate-500">Hanya dikelola Owner</div>
          )}
        </div>
      </section>

      {/* Alert Cards Section (3 Mandatory PRD Warnings) */}
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-slate-900">Kartu Peringatan Kritis</h2>
          <span className="text-xs text-slate-500">Perlu tindak lanjut sebelum pengajuan</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-amber-900 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0" />
                <span>IPK ITB Belum Terverifikasi</span>
              </div>
              {state.profile.alerts.gpaVerified && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Pastikan transkrip resmi Bahasa Inggris S1 Manajemen Rekayasa ITB (2021) dan konversi
              IPK sudah divalidasi untuk syarat KAUST (3.5) dan TU Delft.
            </p>
            {isOwner && (
              <ThemedCheckbox
                checked={state.profile.alerts.gpaVerified}
                onChange={() => toggleAlertFlag('gpaVerified')}
                label="Tandai IPK sudah diverifikasi"
              />
            )}
          </div>

          <div className="rounded-xl border border-orange-200 bg-orange-50/50 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-orange-950 font-semibold text-sm">
                <ShieldAlert className="w-4 h-4 text-orange-600 shrink-0" />
                <span>Skor Resmi IELTS Belum Ada</span>
              </div>
              {state.profile.alerts.ieltsScoreReady && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              Tryout terakhir sudah Overall 7.0, tetapi Writing masih 6.0 (di bawah batas minimal 6.5
              TU Delft). Jadwalkan tes resmi sebelum 20 Feb 2027.
            </p>
            {isOwner && (
              <ThemedCheckbox
                checked={state.profile.alerts.ieltsScoreReady}
                onChange={() => toggleAlertFlag('ieltsScoreReady')}
                label="Tandai sertifikat IELTS resmi terbit"
              />
            )}
          </div>

          <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 text-rose-950 font-semibold text-sm">
                <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>Risiko OSHC Kehamilan (Australia)</span>
              </div>
              {state.profile.alerts.oshcPregnancyReviewed && (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
            </div>
            <p className="text-xs text-slate-700 leading-relaxed">
              OSHC Australia menerapkan masa tunggu 12 bulan untuk layanan persalinan. HPL istri
              pertengahan–akhir 2027 — utamakan KAUST atau intake 2028 pasca lahir.
            </p>
            {isOwner && (
              <ThemedCheckbox
                checked={state.profile.alerts.oshcPregnancyReviewed}
                onChange={() => toggleAlertFlag('oshcPregnancyReviewed')}
                label="Tandai analisis OSHC sudah final"
              />
            )}
          </div>
        </div>
      </section>

      {/* Main Split: IELTS Per-Band Progress & Upcoming Deadlines */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* IELTS Band Breakdown */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Progres IELTS per Band</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Target Overall 7.0 • Batas aman minimal 6.5 per band
              </p>
            </div>
            {isOwner && (
              <Link
                href="/prep/ielts-academic"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
              >
                Detail Modul
              </Link>
            )}
          </div>

          <div className="space-y-3.5">
            {(['Listening', 'Reading', 'Writing', 'Speaking'] as const).map((band) => {
              const score = ieltsReadiness.latestBands[band] ?? 0;
              const meets = score >= 6.5;
              const widthPct = Math.min(100, (score / 9) * 100);
              return (
                <div key={band} className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-700">{band}</span>
                    <span className="font-mono tabular-nums font-semibold">
                      <span className={meets ? 'text-emerald-700' : 'text-amber-700'}>
                        {score.toFixed(1)}
                      </span>
                      <span className="text-slate-400 font-normal"> / 6.5 min</span>
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        meets ? 'bg-indigo-600' : 'bg-amber-500'
                      }`}
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Total sesi belajar tercatat</span>
            <span className="font-mono font-semibold tabular-nums text-slate-900">
              {state.studySessions
                .filter((s) => s.moduleId === 'prep-ielts')
                .reduce((acc, s) => acc + s.durationMinutes, 0)}{' '}
              menit
            </span>
          </div>
        </section>

        {/* Upcoming Deadlines List */}
        <section className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-slate-900">Jadwal Deadline Aktif (WIB)</h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Menampilkan jendela pertengahan 2027 – 2028 dan prasyarat beasiswa
              </p>
            </div>
            <Link
              href="/calendar"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800 whitespace-nowrap"
            >
              Semua Agenda
            </Link>
          </div>

          <div className="divide-y divide-slate-100">
            {upcomingDeadlines.slice(0, 6).map((dl) => {
              const dLeft = daysUntilDate(dl.date);
              return (
                <div
                  key={dl.id}
                  className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-slate-900 truncate">
                        {dl.title}
                      </span>
                      {dl.isEstimated && <EstimateBadge />}
                    </div>
                    <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                      <span>{dl.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">{dl.relatedKey}</span>
                      <span aria-hidden="true">·</span>
                      <span>Verif {formatDateWIB(dl.verifiedAt)}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-xs font-mono font-semibold tabular-nums text-slate-900">
                        {formatDateWIB(dl.date)}
                      </div>
                      <div className="text-[11px] font-mono tabular-nums text-indigo-600">
                        {dLeft >= 0 ? `H-${dLeft}` : 'Selesai'}
                      </div>
                    </div>
                    <CalendarClock className="w-4 h-4 text-slate-300 hidden sm:block" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>

      {/* Bottom Split: Active Tasks & Shortlist Highlights */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Tugas Prioritas Minggu Ini</h2>
            {isOwner && (
              <Link
                href="/tasks/board"
                className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
              >
                Kelola Kanban
              </Link>
            )}
          </div>
          <div className="divide-y divide-slate-100">
            {activeTasks.map((task) => (
              <div key={task.id} className="py-2.5 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900 truncate">{task.title}</div>
                  <div className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                    <span className="font-semibold text-indigo-700">{task.column}</span>
                    <span aria-hidden="true">·</span>
                    <span>Prioritas {task.priority}</span>
                  </div>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-600 shrink-0">
                  {formatDateWIB(task.dueDate)}
                </span>
              </div>
            ))}
          </div>
        </section>

        <section className="lg:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Program Shortlist Utama</h2>
            <Link
              href="/compare"
              className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
            >
              Bandingkan Program
            </Link>
          </div>
          <div className="divide-y divide-slate-100">
            {state.programs
              .filter((p) => p.windowTag !== 'DEPRIORITIZED_EARLY_2027')
              .slice(0, 5)
              .map((prog) => (
                <Link
                  key={prog.id}
                  href={`/programs/${prog.id}`}
                  className="py-2.5 flex items-center justify-between gap-3 hover:bg-slate-50 -mx-2 px-2 rounded-lg transition-colors"
                >
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-slate-900 truncate">
                      {prog.university}
                    </div>
                    <div className="text-xs text-slate-500 truncate">
                      {prog.programName} · {prog.country}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {prog.isEstimatedDeadline && <EstimateBadge />}
                    <TierBadge tier={prog.tier} />
                  </div>
                </Link>
              ))}
          </div>
        </section>
      </div>
    </div>
  );
}
