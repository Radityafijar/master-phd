'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { ArrowRight, GitCompare, LayoutGrid, Plus, Table as TableIcon } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { filterPrograms, formatDateWIB, windowTagLabel } from '@/lib/domain';
import {
  ConfidenceBadge,
  EmptyState,
  EstimateBadge,
  ExternalLinkSafe,
  LoadingSkeleton,
  Modal,
  PageHeader,
  TierBadge,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import {
  ThemedCheckbox,
  ThemedDatePicker,
  ThemedInput,
  ThemedSelect,
  ThemedSwitch,
  ThemedTextarea,
} from '@/components/ui/FormControls';
import type { Program, TierType, WindowTag } from '@/lib/types';

export default function ProgramsPage() {
  const { state, hydrated, isOwner, addProgram } = useApp();

  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('ALL');
  const [field, setField] = useState('ALL');
  const [degree, setDegree] = useState('ALL');
  const [windowTag, setWindowTag] = useState<WindowTag | 'ALL'>('ALL');
  const [tier, setTier] = useState<TierType | 'ALL'>('ALL');
  const [showDeprioritized, setShowDeprioritized] = useState(false);
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');
  const [addModalOpen, setAddModalOpen] = useState(false);

  // New Program form state
  const [formUni, setFormUni] = useState('');
  const [formName, setFormName] = useState('');
  const [formCountry, setFormCountry] = useState('Arab Saudi');
  const [formRegion, setFormRegion] = useState<Program['region']>('Timur Tengah');
  const [formField, setFormField] = useState('Computer Science & AI');
  const [formDegree, setFormDegree] = useState<Program['degree']>('S2');
  const [formWindow, setFormWindow] = useState<WindowTag>('FALL_2028');
  const [formTier, setFormTier] = useState<TierType>('Target');
  const [formDeadline, setFormDeadline] = useState('2027-12-15');
  const [formEstimated, setFormEstimated] = useState(true);
  const [formGre, setFormGre] = useState<Program['greRequired']>('Tidak Wajib');
  const [formSourceUrl, setFormSourceUrl] = useState('https://');
  const [formNotes, setFormNotes] = useState('');
  const [formError, setFormError] = useState('');

  const countries = useMemo(
    () => Array.from(new Set(state.programs.map((p) => p.country))).sort(),
    [state.programs],
  );
  const fields = useMemo(
    () => Array.from(new Set(state.programs.map((p) => p.field))).sort(),
    [state.programs],
  );

  const filtered = useMemo(
    () =>
      filterPrograms(state.programs, {
        search,
        country,
        field,
        degree,
        windowTag,
        tier,
        showDeprioritized,
      }),
    [state.programs, search, country, field, degree, windowTag, tier, showDeprioritized],
  );

  const deprioritizedCount = useMemo(
    () => state.programs.filter((p) => p.windowTag === 'DEPRIORITIZED_EARLY_2027').length,
    [state.programs],
  );

  const resetFilters = () => {
    setSearch('');
    setCountry('ALL');
    setField('ALL');
    setDegree('ALL');
    setWindowTag('ALL');
    setTier('ALL');
    setShowDeprioritized(false);
  };

  const handleAddProgram = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!formUni.trim() || !formName.trim()) {
      setFormError('Universitas dan nama program wajib diisi.');
      return;
    }
    if (!formDeadline) {
      setFormError('Tanggal deadline wajib dipilih.');
      return;
    }
    if (!/^https?:\/\/.+/.test(formSourceUrl.trim())) {
      setFormError('URL sumber resmi (http/https) wajib diisi agar data dapat ditelusuri.');
      return;
    }
    const extKey = `PRG-${String(state.programs.length + 101)}`;
    addProgram({
      externalKey: extKey,
      university: formUni.trim(),
      programName: formName.trim(),
      country: formCountry,
      region: formRegion,
      field: formField,
      degree: formDegree,
      intake: windowTagLabel(formWindow),
      windowTag: formWindow,
      tier: formTier,
      deadline: formDeadline,
      isEstimatedDeadline: formEstimated,
      deadlineBasis: formEstimated
        ? 'Estimasi berdasarkan siklus sebelumnya'
        : 'Jadwal resmi universitas',
      greRequired: formGre,
      ieltsMinOverall: 6.5,
      ieltsMinBand: 6.0,
      toeflMin: 90,
      gpaMin: '3.2 / 4.0',
      fundingType: 'Beasiswa Penuh / LPDP',
      stipendSummary: 'Sesuai skema beasiswa tujuan',
      tuitionCoverage: '100%',
      familySupportSummary: 'Perlu verifikasi detail visa dependen dan asuransi keluarga',
      remoteWorkPolicy: 'Mengikuti aturan visa pelajar negara tujuan',
      requirements: ['IELTS Academic', 'Transkrip S1 ITB', 'Statement of Purpose', '2–3 LoR'],
      linkedScholarshipKeys: ['SCH-LPDP-T2'],
      sourceUrl: formSourceUrl.trim(),
      verifiedAt: new Date().toISOString().slice(0, 10),
      confidence: formEstimated ? 'ESTIMATED_PREVIOUS_CYCLE' : 'HIGH_OFFICIAL',
      reviewStatus: 'APPROVED',
      notes: formNotes.trim() || 'Ditambahkan secara manual oleh Owner.',
    });
    setFormUni('');
    setFormName('');
    setFormSourceUrl('https://');
    setFormNotes('');
    setAddModalOpen(false);
  };

  if (!hydrated) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Daftar Program Studi S2/S3"
        description="Shortlist program berbeasiswa penuh untuk jendela pertengahan 2027 – Fall 2028. Program awal 2027 (DEPRIORITIZED_EARLY_2027) disembunyikan secara default."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/compare"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap"
            >
              <GitCompare className="w-3.5 h-3.5" />
              <span>Bandingkan (2–4)</span>
            </Link>
            {isOwner && (
              <button
                type="button"
                onClick={() => setAddModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Program</span>
              </button>
            )}
          </div>
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Program Studi" />}

      {/* Filter Panel — 100% Custom Themed HTML Inputs */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-3">
          <ThemedInput
            type="search"
            aria-label="Cari program atau universitas"
            placeholder="Cari KAUST, TU Delft, PRG-..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onClear={() => setSearch('')}
            wrapperClassName="lg:col-span-2"
          />
          <ThemedSelect
            ariaLabel="Filter Negara"
            value={country}
            onChange={setCountry}
            options={[
              { value: 'ALL', label: 'Semua Negara' },
              ...countries.map((c) => ({ value: c, label: c })),
            ]}
          />
          <ThemedSelect
            ariaLabel="Filter Bidang"
            value={field}
            onChange={setField}
            options={[
              { value: 'ALL', label: 'Semua Bidang' },
              ...fields.map((f) => ({ value: f, label: f })),
            ]}
          />
          <ThemedSelect
            ariaLabel="Filter Jendela Intake"
            value={windowTag}
            onChange={(val) => setWindowTag(val as WindowTag | 'ALL')}
            options={[
              { value: 'ALL', label: 'Semua Jendela' },
              { value: 'LATE_FALL_2027', label: 'Late Fall 2027' },
              { value: 'SPRING_2028', label: 'Spring 2028' },
              { value: 'FALL_2028', label: 'Fall 2028' },
              { value: 'DEPRIORITIZED_EARLY_2027', label: 'Prioritas Rendah (Awal 2027)' },
            ]}
          />
          <ThemedSelect
            ariaLabel="Filter Tier Shortlist"
            value={tier}
            onChange={(val) => setTier(val as TierType | 'ALL')}
            options={[
              { value: 'ALL', label: 'Semua Tier' },
              { value: 'Reach', label: 'Reach (Ungu)' },
              { value: 'Target', label: 'Target (Biru)' },
              { value: 'Safe', label: 'Safe (Hijau)' },
            ]}
          />
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-4 flex-wrap">
            <ThemedSwitch
              checked={showDeprioritized}
              onChange={setShowDeprioritized}
              label={`Tampilkan DEPRIORITIZED_EARLY_2027 (${deprioritizedCount})`}
            />
            <ThemedSelect
              ariaLabel="Filter Jenjang"
              value={degree}
              onChange={setDegree}
              className="w-36"
              options={[
                { value: 'ALL', label: 'Semua Jenjang' },
                { value: 'S2', label: 'S2 (Master)' },
                { value: 'S3', label: 'S3 (PhD)' },
                { value: 'S2/S3', label: 'S2/S3' },
              ]}
            />
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500 font-mono tabular-nums">
              {filtered.length} program ditampilkan
            </span>
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setViewMode('table')}
                aria-label="Tampilan tabel"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  viewMode === 'table' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <TableIcon className="w-3.5 h-3.5" />
                <span>Tabel</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('cards')}
                aria-label="Tampilan kartu"
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold transition-colors ${
                  viewMode === 'cards' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Kartu</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Results */}
      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada program yang cocok dengan filter"
          description="Coba longgarkan filter negara, jendela intake, atau aktifkan program prioritas rendah."
          actionLabel="Reset Semua Filter"
          onAction={resetFilters}
        />
      ) : viewMode === 'table' ? (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[900px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Program &amp; Universitas</th>
                <th className="py-3 px-4">Negara &amp; Jendela</th>
                <th className="py-3 px-4">Deadline (WIB)</th>
                <th className="py-3 px-4">Tier</th>
                <th className="py-3 px-4">Syarat Tes</th>
                <th className="py-3 px-4">Sumber &amp; Keyakinan</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {filtered.map((p) => (
                <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{p.university}</div>
                    <div className="text-xs text-slate-600 mt-0.5">
                      {p.programName}{' '}
                      <span className="font-mono text-slate-400">· {p.externalKey}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="text-xs font-medium text-slate-800">{p.country}</div>
                    <div className="text-xs text-slate-500 mt-0.5">
                      {windowTagLabel(p.windowTag)}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-xs font-semibold tabular-nums text-slate-900">
                        {formatDateWIB(p.deadline)}
                      </span>
                      {p.isEstimatedDeadline && <EstimateBadge />}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 truncate max-w-[200px]">
                      {p.fundingType}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <TierBadge tier={p.tier} />
                  </td>
                  <td className="py-3.5 px-4 text-xs text-slate-600">
                    <div className="font-mono tabular-nums">
                      IELTS ≥ {p.ieltsMinOverall.toFixed(1)} (band {p.ieltsMinBand.toFixed(1)})
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      GRE:{' '}
                      <span
                        className={
                          p.greRequired === 'Wajib' ? 'font-semibold text-rose-700' : 'text-slate-600'
                        }
                      >
                        {p.greRequired}
                      </span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex flex-col gap-1 items-start">
                      <ConfidenceBadge confidence={p.confidence} />
                      <ExternalLinkSafe url={p.sourceUrl} label={`Verif ${formatDateWIB(p.verifiedAt)}`} />
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-right">
                    <Link
                      href={`/programs/${p.id}`}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50 hover:border-indigo-200 transition-colors whitespace-nowrap"
                    >
                      <span>Detail</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((p) => (
            <article
              key={p.id}
              className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col justify-between gap-4 hover:border-indigo-200 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-xs text-slate-500">
                      {p.country} · {p.degree} · {p.externalKey}
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mt-0.5">{p.university}</h3>
                    <p className="text-xs text-slate-600 mt-0.5">{p.programName}</p>
                  </div>
                  <TierBadge tier={p.tier} />
                </div>

                <div className="flex items-center gap-2 flex-wrap text-xs">
                  <span className="font-mono font-semibold tabular-nums text-slate-900">
                    Deadline: {formatDateWIB(p.deadline)}
                  </span>
                  {p.isEstimatedDeadline && <EstimateBadge />}
                </div>

                <div className="text-xs text-slate-600 space-y-1">
                  <div>
                    <strong className="text-slate-800">Pendanaan:</strong> {p.fundingType}
                  </div>
                  <div>
                    <strong className="text-slate-800">Keluarga:</strong> {p.familySupportSummary}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <ConfidenceBadge confidence={p.confidence} />
                <Link
                  href={`/programs/${p.id}`}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:text-indigo-800"
                >
                  <span>Lihat Detail</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Modal Tambah Program (Owner Only) */}
      <Modal
        open={addModalOpen}
        onClose={() => setAddModalOpen(false)}
        title="Tambah Program Target Baru"
        description="Semua program wajib menyertakan sumber resmi dan tanggal deadline untuk audit."
        maxWidth="max-w-xl"
      >
        <form onSubmit={handleAddProgram} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <ThemedInput
              label="Universitas"
              required
              value={formUni}
              onChange={(e) => setFormUni(e.target.value)}
              placeholder="Contoh: KTH Royal Institute"
            />
            <ThemedInput
              label="Nama Program"
              required
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              placeholder="Contoh: MSc Machine Learning"
            />
            <ThemedInput
              label="Negara"
              required
              value={formCountry}
              onChange={(e) => setFormCountry(e.target.value)}
            />
            <ThemedSelect
              label="Kawasan"
              value={formRegion}
              onChange={(v) => setFormRegion(v as Program['region'])}
              options={[
                { value: 'Timur Tengah', label: 'Timur Tengah' },
                { value: 'Australia', label: 'Australia' },
                { value: 'Eropa', label: 'Eropa' },
                { value: 'Asia', label: 'Asia' },
              ]}
            />
            <ThemedInput
              label="Bidang Studi"
              value={formField}
              onChange={(e) => setFormField(e.target.value)}
            />
            <ThemedSelect
              label="Jenjang"
              value={formDegree}
              onChange={(v) => setFormDegree(v as Program['degree'])}
              options={[
                { value: 'S2', label: 'S2 (Master)' },
                { value: 'S3', label: 'S3 (PhD)' },
                { value: 'S2/S3', label: 'S2/S3' },
              ]}
            />
            <ThemedSelect
              label="Jendela Intake (windowTag)"
              value={formWindow}
              onChange={(v) => setFormWindow(v as WindowTag)}
              options={[
                { value: 'LATE_FALL_2027', label: 'Late Fall 2027' },
                { value: 'SPRING_2028', label: 'Spring 2028' },
                { value: 'FALL_2028', label: 'Fall 2028' },
                { value: 'DEPRIORITIZED_EARLY_2027', label: 'Deprioritized Early 2027' },
              ]}
            />
            <ThemedSelect
              label="Tier Shortlist"
              value={formTier}
              onChange={(v) => setFormTier(v as TierType)}
              options={[
                { value: 'Reach', label: 'Reach (Ungu)' },
                { value: 'Target', label: 'Target (Biru)' },
                { value: 'Safe', label: 'Safe (Hijau)' },
              ]}
            />
            <ThemedDatePicker
              label="Tanggal Deadline (WIB)"
              required
              value={formDeadline}
              onChange={setFormDeadline}
            />
            <ThemedSelect
              label="Syarat GRE General"
              value={formGre}
              onChange={(v) => setFormGre(v as Program['greRequired'])}
              options={[
                { value: 'Tidak Wajib', label: 'Tidak Wajib' },
                { value: 'Opsional', label: 'Opsional' },
                { value: 'Wajib', label: 'Wajib' },
              ]}
            />
          </div>

          <ThemedCheckbox
            checked={formEstimated}
            onChange={setFormEstimated}
            label="Tandai deadline sebagai estimasi berdasarkan siklus sebelumnya"
          />

          <ThemedInput
            label="URL Sumber Resmi"
            type="url"
            required
            value={formSourceUrl}
            onChange={(e) => setFormSourceUrl(e.target.value)}
            placeholder="https://admissions.university.edu/..."
          />

          <ThemedTextarea
            label="Catatan Strategi"
            value={formNotes}
            onChange={(e) => setFormNotes(e.target.value)}
            placeholder="Catatan kecocokan lab, dukungan keluarga, atau prasyarat..."
          />

          {formError && (
            <p className="text-xs font-medium text-rose-600" role="alert">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setAddModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Simpan Program
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
