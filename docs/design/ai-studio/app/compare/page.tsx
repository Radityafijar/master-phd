'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useApp } from '@/components/AppProvider';
import { formatDateWIB, windowTagLabel } from '@/lib/domain';
import {
  ConfidenceBadge,
  EmptyState,
  EstimateBadge,
  ExternalLinkSafe,
  LoadingSkeleton,
  PageHeader,
  TierBadge,
} from '@/components/ui/CommonUI';
import { ThemedCheckbox } from '@/components/ui/FormControls';

export default function CompareProgramsPage() {
  const { state, hydrated } = useApp();
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'prg-kaust-f27-r3',
    'prg-tudelft-mot',
    'prg-dtu-s28',
  ]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= 4) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const selectedPrograms = useMemo(
    () =>
      selectedIds
        .map((id) => state.programs.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [selectedIds, state.programs],
  );

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Perbandingan Program (2–4 Berdampingan)"
        description="Pilih 2 hingga 4 program untuk membandingkan deadline, syarat IELTS/GRE, stipend, dukungan keluarga, serta aturan kerja remote."
      />

      {/* Selector Bar using ThemedCheckbox */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-bold text-slate-700">
            Pilih Program ({selectedIds.length}/4 dipilih)
          </h2>
          <button
            type="button"
            onClick={() => setSelectedIds(['prg-kaust-f27-r3', 'prg-tudelft-mot'])}
            className="text-xs font-semibold text-indigo-600 hover:text-indigo-800"
          >
            Reset Pilihan Default
          </button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {state.programs.map((prog) => {
            const checked = selectedIds.includes(prog.id);
            return (
              <div
                key={prog.id}
                className={`rounded-lg border p-2.5 transition-colors ${
                  checked ? 'border-indigo-300 bg-indigo-50/40' : 'border-slate-200 bg-white'
                }`}
              >
                <ThemedCheckbox
                  checked={checked}
                  onChange={() => toggleSelect(prog.id)}
                  label={prog.university}
                  description={`${prog.programName} (${prog.country})`}
                />
              </div>
            );
          })}
        </div>
      </section>

      {selectedPrograms.length < 2 ? (
        <EmptyState
          title="Pilih minimal 2 program untuk dibandingkan"
          description="Centang 2 hingga 4 program pada daftar di atas untuk menampilkan matriks perbandingan berdampingan."
          actionLabel="Pilih 3 Program Utama"
          onAction={() => setSelectedIds(['prg-kaust-f27-r3', 'prg-tudelft-mot', 'prg-dtu-s28'])}
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[780px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80">
                <th className="py-3.5 px-4 text-xs font-bold text-slate-500 w-44">Kriteria</th>
                {selectedPrograms.map((p) => (
                  <th key={p.id} className="py-3.5 px-4 align-top">
                    <div className="flex items-center gap-2 mb-1">
                      <TierBadge tier={p.tier} />
                      <span className="font-mono text-[11px] text-slate-400">{p.externalKey}</span>
                    </div>
                    <Link
                      href={`/programs/${p.id}`}
                      className="text-sm font-bold text-slate-900 hover:text-indigo-700"
                    >
                      {p.university}
                    </Link>
                    <div className="text-xs font-normal text-slate-600 mt-0.5">{p.programName}</div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-600 bg-slate-50/40">Negara &amp; Jendela</td>
                {selectedPrograms.map((p) => (
                  <td key={p.id} className="py-3 px-4 text-slate-800">
                    <div className="font-semibold">{p.country}</div>
                    <div className="text-slate-500 mt-0.5">{windowTagLabel(p.windowTag)}</div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-600 bg-slate-50/40">Deadline (WIB)</td>
                {selectedPrograms.map((p) => (
                  <td key={p.id} className="py-3 px-4">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="font-mono font-semibold tabular-nums text-slate-900">
                        {formatDateWIB(p.deadline)}
                      </span>
                      {p.isEstimatedDeadline && <EstimateBadge />}
                    </div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-600 bg-slate-50/40">IELTS / TOEFL</td>
                {selectedPrograms.map((p) => (
                  <td key={p.id} className="py-3 px-4 font-mono tabular-nums text-slate-800">
                    IELTS ≥ {p.ieltsMinOverall.toFixed(1)} (band {p.ieltsMinBand.toFixed(1)}) · TOEFL ≥{' '}
                    {p.toeflMin}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-600 bg-slate-50/40">GRE General</td>
                {selectedPrograms.map((p) => (
                  <td key={p.id} className="py-3 px-4">
                    <span
                      className={
                        p.greRequired === 'Wajib'
                          ? 'font-semibold text-rose-700'
                          : 'font-medium text-slate-800'
                      }
                    >
                      {p.greRequired}
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-600 bg-slate-50/40">Beasiswa &amp; Stipend</td>
                {selectedPrograms.map((p) => (
                  <td key={p.id} className="py-3 px-4 text-slate-700 space-y-1">
                    <div className="font-semibold text-slate-900">{p.fundingType}</div>
                    <div>{p.stipendSummary}</div>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-600 bg-slate-50/40">Dukungan Keluarga</td>
                {selectedPrograms.map((p) => (
                  <td key={p.id} className="py-3 px-4 text-slate-700 leading-relaxed">
                    {p.familySupportSummary}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-600 bg-slate-50/40">Aturan Kerja Remote</td>
                {selectedPrograms.map((p) => (
                  <td key={p.id} className="py-3 px-4 text-slate-700 leading-relaxed">
                    {p.remoteWorkPolicy}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-semibold text-slate-600 bg-slate-50/40">Sumber &amp; Verifikasi</td>
                {selectedPrograms.map((p) => (
                  <td key={p.id} className="py-3 px-4 space-y-1.5">
                    <ConfidenceBadge confidence={p.confidence} />
                    <div>
                      <ExternalLinkSafe url={p.sourceUrl} label={`Verif ${formatDateWIB(p.verifiedAt)}`} />
                    </div>
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
