'use client';

import React, { useMemo, useState } from 'react';
import { LayoutGrid, Table as TableIcon } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateWIB } from '@/lib/domain';
import {
  ConfidenceBadge,
  EmptyState,
  EstimateBadge,
  ExternalLinkSafe,
  LoadingSkeleton,
  PageHeader,
} from '@/components/ui/CommonUI';
import { ThemedInput, ThemedSelect } from '@/components/ui/FormControls';

export default function ScholarshipsPage() {
  const { state, hydrated } = useApp();
  const [search, setSearch] = useState('');
  const [region, setRegion] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  const regions = useMemo(
    () => Array.from(new Set(state.scholarships.map((s) => s.region))),
    [state.scholarships],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.scholarships.filter((s) => {
      if (region !== 'ALL' && s.region !== region) return false;
      if (status !== 'ALL' && s.status !== status) return false;
      if (q && !`${s.name} ${s.provider} ${s.coverage} ${s.externalKey}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.scholarships, search, region, status]);

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pelacak Beasiswa Penuh"
        description="Daftar skema pendanaan utama termasuk prasyarat awal 2027 (LPDP Tahap 1 & Australia Awards 2028) serta fellowship langsung kampus."
      />

      <section className="rounded-xl border border-slate-200 bg-white p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          <ThemedInput
            type="search"
            aria-label="Cari beasiswa"
            placeholder="Cari LPDP, KAUST, AAS, MBZUAI..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
          />
          <ThemedSelect
            ariaLabel="Filter Kawasan Beasiswa"
            value={region}
            onChange={setRegion}
            options={[
              { value: 'ALL', label: 'Semua Kawasan' },
              ...regions.map((r) => ({ value: r, label: r })),
            ]}
          />
          <ThemedSelect
            ariaLabel="Filter Status Beasiswa"
            value={status}
            onChange={setStatus}
            options={[
              { value: 'ALL', label: 'Semua Status' },
              { value: 'Prasyarat Aktif', label: 'Prasyarat Aktif' },
              { value: 'Terbuka', label: 'Terbuka' },
              { value: 'Mendatang', label: 'Mendatang' },
            ]}
          />
        </div>

        <div className="inline-flex rounded-lg bg-slate-100 p-1 shrink-0 self-start lg:self-auto">
          <button
            type="button"
            onClick={() => setViewMode('cards')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
              viewMode === 'cards' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Kartu</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
              viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
            }`}
          >
            <TableIcon className="w-3.5 h-3.5" />
            <span>Tabel</span>
          </button>
        </div>
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada beasiswa ditemukan"
          description="Ubah kata kunci pencarian atau reset filter kawasan dan status."
          actionLabel="Reset Filter"
          onAction={() => {
            setSearch('');
            setRegion('ALL');
            setStatus('ALL');
          }}
        />
      ) : viewMode === 'cards' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filtered.map((sch) => (
            <article
              key={sch.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-xs text-slate-500">
                      {sch.provider} · {sch.region} · <span className="font-mono">{sch.externalKey}</span>
                    </div>
                    <h2 className="text-base font-bold text-slate-900 mt-0.5">{sch.name}</h2>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0 flex-wrap justify-end">
                    {sch.isPrerequisite && (
                      <span className="px-2 py-0.5 rounded-md text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                        Prasyarat
                      </span>
                    )}
                    {sch.isEstimated && <EstimateBadge />}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 rounded-lg bg-slate-50 p-3 text-xs">
                  <div>
                    <div className="text-slate-500">Buka – Tutup (WIB)</div>
                    <div className="font-mono font-semibold tabular-nums text-slate-900 mt-0.5">
                      {formatDateWIB(sch.openDate)} – {formatDateWIB(sch.closeDate)}
                    </div>
                  </div>
                  <div>
                    <div className="text-slate-500">Stipend Bulanan</div>
                    <div className="font-semibold text-slate-900 mt-0.5">{sch.monthlyStipend}</div>
                  </div>
                </div>

                <div className="text-xs text-slate-600 space-y-1.5">
                  <div>
                    <strong className="text-slate-800">Cakupan:</strong> {sch.coverage}
                  </div>
                  <div>
                    <strong className="text-slate-800">Keluarga:</strong> {sch.familyAllowance}
                  </div>
                  <div>
                    <strong className="text-slate-800">Ikatan Dinas:</strong> {sch.bondRequirement}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2 flex-wrap">
                <ConfidenceBadge confidence={sch.confidence} />
                <ExternalLinkSafe url={sch.sourceUrl} label={`Sumber · Verif ${formatDateWIB(sch.verifiedAt)}`} />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[880px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Beasiswa</th>
                <th className="py-3 px-4">Jendela Pendaftaran</th>
                <th className="py-3 px-4">Stipend &amp; Keluarga</th>
                <th className="py-3 px-4">Ikatan Dinas</th>
                <th className="py-3 px-4">Sumber &amp; Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((sch) => (
                <tr key={sch.id} className="hover:bg-slate-50/80">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{sch.name}</div>
                    <div className="text-slate-500 mt-0.5">
                      {sch.provider} · {sch.region}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums">
                    <div className="font-semibold text-slate-900">
                      {formatDateWIB(sch.openDate)} – {formatDateWIB(sch.closeDate)}
                    </div>
                    <div className="mt-1 flex items-center gap-1.5">
                      {sch.isEstimated && <EstimateBadge />}
                      {sch.isPrerequisite && (
                        <span className="px-2 py-0.5 rounded-md font-sans font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200">
                          Prasyarat
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 max-w-xs">
                    <div className="font-semibold text-slate-900">{sch.monthlyStipend}</div>
                    <div className="text-slate-500 mt-0.5">{sch.familyAllowance}</div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700">{sch.bondRequirement}</td>
                  <td className="py-3.5 px-4 space-y-1">
                    <ConfidenceBadge confidence={sch.confidence} />
                    <div>
                      <ExternalLinkSafe url={sch.sourceUrl} label={`Verif ${formatDateWIB(sch.verifiedAt)}`} />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
