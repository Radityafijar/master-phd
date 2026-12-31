'use client';

import React, { useMemo } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, CheckCircle2, ClipboardPlus, Globe, HeartHandshake, ShieldCheck, Wallet } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateTimeWIB, formatDateWIB, windowTagLabel } from '@/lib/domain';
import {
  ConfidenceBadge,
  EmptyState,
  EstimateBadge,
  ExternalLinkSafe,
  LoadingSkeleton,
  TierBadge,
} from '@/components/ui/CommonUI';

export default function ProgramDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const { state, hydrated, isOwner, createApplicationFromProgram } = useApp();

  const program = useMemo(
    () => state.programs.find((p) => p.id === params.id),
    [state.programs, params.id],
  );

  const linkedScholarships = useMemo(() => {
    if (!program) return [];
    return state.scholarships.filter((s) =>
      program.linkedScholarshipKeys.includes(s.externalKey),
    );
  }, [state.scholarships, program]);

  const relatedLogs = useMemo(() => {
    if (!program) return [];
    return state.auditLogs.filter((l) => l.entityKey === program.externalKey);
  }, [state.auditLogs, program]);

  const existingApp = useMemo(
    () => state.applications.find((a) => a.programId === params.id),
    [state.applications, params.id],
  );

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  if (!program) {
    return (
      <EmptyState
        title="Program tidak ditemukan"
        description="Program yang diminta mungkin telah dihapus atau ID tidak valid."
        actionLabel="Kembali ke Daftar Program"
        onAction={() => router.push('/programs')}
      />
    );
  }

  const handleCreateApp = () => {
    createApplicationFromProgram(program);
    router.push('/applications');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/programs"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700 mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Program</span>
        </Link>

        <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 pb-5 border-b border-slate-200">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap text-xs text-slate-500">
              <span className="font-mono font-semibold text-slate-700">{program.externalKey}</span>
              <span aria-hidden="true">·</span>
              <span>{program.country}</span>
              <span aria-hidden="true">·</span>
              <span>{windowTagLabel(program.windowTag)}</span>
              <TierBadge tier={program.tier} />
              {program.isEstimatedDeadline && <EstimateBadge />}
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              {program.university} — {program.programName}
            </h1>
            <p className="text-sm text-slate-600 max-w-3xl">{program.notes}</p>
          </div>

          {isOwner && (
            <div className="shrink-0">
              {existingApp ? (
                <Link
                  href="/applications"
                  className="inline-flex items-center gap-2 rounded-lg border border-indigo-200 bg-indigo-50 px-4 py-2.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 whitespace-nowrap"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Lihat di Pipeline ({existingApp.stage})</span>
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleCreateApp}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2.5 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                >
                  <ClipboardPlus className="w-4 h-4" />
                  <span>Buat Aplikasi di Pipeline</span>
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Key Metrics Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Deadline (WIB)</div>
          <div className="text-lg font-bold font-mono tabular-nums text-slate-900 mt-1">
            {formatDateWIB(program.deadline)}
          </div>
          <div className="text-xs text-slate-500 mt-1">{program.deadlineBasis}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Syarat Bahasa &amp; GRE</div>
          <div className="text-sm font-semibold font-mono tabular-nums text-slate-900 mt-1">
            IELTS ≥ {program.ieltsMinOverall.toFixed(1)} (min {program.ieltsMinBand.toFixed(1)})
          </div>
          <div className="text-xs text-slate-600 mt-1">
            TOEFL ≥ {program.toeflMin} · GRE: <strong>{program.greRequired}</strong>
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">IPK &amp; Pendanaan</div>
          <div className="text-sm font-semibold text-slate-900 mt-1">{program.gpaMin}</div>
          <div className="text-xs text-slate-600 mt-1">{program.tuitionCoverage}</div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Verifikasi Fakta</div>
          <div className="mt-1.5">
            <ConfidenceBadge confidence={program.confidence} />
          </div>
          <div className="text-xs text-slate-500 mt-1.5 font-mono tabular-nums">
            Terverifikasi: {formatDateWIB(program.verifiedAt)}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Details */}
        <div className="lg:col-span-7 space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900">Persyaratan Admisi Utama</h2>
            <ul className="space-y-2 text-sm text-slate-700">
              {program.requirements.map((req) => (
                <li key={req} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-indigo-500 shrink-0 mt-0.5" />
                  <span>{req}</span>
                </li>
              ))}
            </ul>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-indigo-600" />
              <span>Dukungan Keluarga &amp; Aturan Kerja Remote</span>
            </h2>
            <div className="space-y-3 text-sm text-slate-700">
              <div>
                <div className="text-xs font-semibold text-slate-500">Dukungan Keluarga &amp; Medis</div>
                <p className="mt-0.5">{program.familySupportSummary}</p>
              </div>
              <div className="pt-3 border-t border-slate-100">
                <div className="text-xs font-semibold text-slate-500">Aturan Kerja Paruh Waktu / Remote</div>
                <p className="mt-0.5">{program.remoteWorkPolicy}</p>
              </div>
            </div>
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Riwayat Perubahan &amp; Audit</span>
            </h2>
            {relatedLogs.length === 0 ? (
              <p className="text-xs text-slate-500">
                Belum ada riwayat perubahan tambahan sejak data seed diverifikasi.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {relatedLogs.map((log) => (
                  <div key={log.id} className="py-2.5 text-xs space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">{log.action}</span>
                      <span className="font-mono text-slate-400">{formatDateTimeWIB(log.timestamp)}</span>
                    </div>
                    <p className="text-slate-600">{log.summary}</p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        {/* Right Funding & Source */}
        <div className="lg:col-span-5 space-y-5">
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Wallet className="w-4 h-4 text-indigo-600" />
              <span>Pendanaan &amp; Beasiswa Terkait</span>
            </h2>
            <div className="text-sm text-slate-700 space-y-1">
              <div className="font-semibold text-slate-900">{program.fundingType}</div>
              <p className="text-xs text-slate-600">{program.stipendSummary}</p>
            </div>
            {linkedScholarships.length > 0 && (
              <div className="pt-3 border-t border-slate-100 space-y-2.5">
                {linkedScholarships.map((sch) => (
                  <div
                    key={sch.id}
                    className="rounded-lg bg-slate-50 p-3 text-xs space-y-1"
                  >
                    <div className="font-semibold text-slate-900">{sch.name}</div>
                    <div className="text-slate-600">
                      Tutup:{' '}
                      <span className="font-mono font-semibold tabular-nums">
                        {formatDateWIB(sch.closeDate)}
                      </span>
                    </div>
                    <div className="text-slate-500">{sch.monthlyStipend}</div>
                  </div>
                ))}
              </div>
            )}
          </section>

          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Globe className="w-4 h-4 text-indigo-600" />
              <span>Sumber Resmi &amp; Traceability</span>
            </h2>
            <div className="space-y-2 text-xs">
              <div>
                <div className="text-slate-500 mb-1">Tautan Halaman Resmi</div>
                <ExternalLinkSafe url={program.sourceUrl} label={program.sourceUrl} />
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                <span className="text-slate-500">Tanggal Verifikasi</span>
                <span className="font-mono font-semibold tabular-nums text-slate-900">
                  {formatDateWIB(program.verifiedAt)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Status Review</span>
                <span className="font-semibold text-emerald-700">{program.reviewStatus}</span>
              </div>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
