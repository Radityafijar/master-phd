'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, HeartHandshake, Plus, Wallet } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateWIB, formatIdr } from '@/lib/domain';
import {
  ExternalLinkSafe,
  LoadingSkeleton,
  Modal,
  PageHeader,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import {
  ThemedDatePicker,
  ThemedInput,
  ThemedSelect,
  ThemedTextarea,
} from '@/components/ui/FormControls';
import type { BudgetItem } from '@/lib/types';

export default function FamilyBudgetPage() {
  const { state, hydrated, isOwner, addBudgetItem, updateBudgetStatus } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  const [itemName, setItemName] = useState('');
  const [category, setCategory] = useState<BudgetItem['category']>('Tes & Sertifikasi');
  const [estimatedIdr, setEstimatedIdr] = useState('3500000');
  const [actualIdr, setActualIdr] = useState('0');
  const [targetDate, setTargetDate] = useState('2027-03-01');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const totals = useMemo(() => {
    const est = state.budgetItems.reduce((acc, b) => acc + b.estimatedIdr, 0);
    const act = state.budgetItems.reduce((acc, b) => acc + b.actualIdr, 0);
    return { est, act, remaining: Math.max(0, est - act) };
  }, [state.budgetItems]);

  const handleAddBudget = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!itemName.trim()) {
      setFormError('Nama pos anggaran wajib diisi.');
      return;
    }
    addBudgetItem({
      category,
      itemName: itemName.trim(),
      estimatedIdr: Math.max(0, Number(estimatedIdr) || 0),
      actualIdr: Math.max(0, Number(actualIdr) || 0),
      targetDate: targetDate || '2027-03-01',
      status: 'Direncanakan',
      notes: notes.trim(),
    });
    setItemName('');
    setNotes('');
    setModalOpen(false);
  };

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Budget Pra-Keberangkatan & Matriks Keluarga"
        description="Perencanaan biaya sebelum keberangkatan dan perbandingan visa dependen, housing, asuransi persalinan (HPL pertengahan–akhir 2027), serta aturan kerja per negara."
        actions={
          isOwner ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Pos Anggaran</span>
            </button>
          ) : null
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Budget & Keluarga" />}

      {/* Budget KPI Summary */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500 flex items-center justify-between">
            <span>Total Estimasi Anggaran</span>
            <Wallet className="w-4 h-4 text-indigo-600" />
          </div>
          <div className="text-2xl font-bold font-mono tabular-nums text-slate-900 mt-2">
            {formatIdr(totals.est)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Sudah Dialokasikan / Terbayar</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-emerald-700 mt-2">
            {formatIdr(totals.act)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5">
          <div className="text-xs text-slate-500">Sisa Kebutuhan Dana</div>
          <div className="text-2xl font-bold font-mono tabular-nums text-amber-700 mt-2">
            {formatIdr(totals.remaining)}
          </div>
        </div>
      </section>

      {/* Budget Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="text-sm font-bold text-slate-900">Rincian Anggaran Pra-Keberangkatan</h2>
          <span className="text-xs text-slate-500 font-mono tabular-nums">
            {state.budgetItems.length} pos
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Pos Anggaran</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4 text-right">Estimasi (IDR)</th>
                <th className="py-3 px-4 text-right">Tersedia/Terbayar</th>
                <th className="py-3 px-4">Target</th>
                <th className="py-3 px-4">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {state.budgetItems.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900 text-sm">{b.itemName}</div>
                    {b.notes && <div className="text-slate-500 mt-0.5">{b.notes}</div>}
                  </td>
                  <td className="py-3.5 px-4 text-slate-600">{b.category}</td>
                  <td className="py-3.5 px-4 text-right font-mono font-semibold tabular-nums text-slate-900">
                    {formatIdr(b.estimatedIdr)}
                  </td>
                  <td className="py-3.5 px-4 text-right font-mono tabular-nums text-emerald-700">
                    {formatIdr(b.actualIdr)}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600">
                    {formatDateWIB(b.targetDate)}
                  </td>
                  <td className="py-3.5 px-4 w-44">
                    {isOwner ? (
                      <ThemedSelect
                        ariaLabel={`Status anggaran ${b.itemName}`}
                        value={b.status}
                        onChange={(v) => updateBudgetStatus(b.id, v as BudgetItem['status'])}
                        options={[
                          { value: 'Direncanakan', label: 'Direncanakan' },
                          { value: 'Dialokasikan', label: 'Dialokasikan' },
                          { value: 'Terbayar', label: 'Terbayar' },
                        ]}
                      />
                    ) : (
                      <span className="font-semibold text-slate-800">{b.status}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Family Matrix per Country */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <HeartHandshake className="w-4 h-4 text-indigo-600" />
              <span>Matriks Kesiapan Keluarga per Negara</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Fokus pada visa dependen, housing keluarga, perlindungan persalinan, dan aturan kerja remote.
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-1.5 rounded-lg">
            <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
            <span>Waspada: OSHC Australia tunggu 12 bln</span>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1040px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Negara &amp; Kampus</th>
                <th className="py-3 px-4">Visa Dependen</th>
                <th className="py-3 px-4">Housing Keluarga</th>
                <th className="py-3 px-4">Asuransi Persalinan</th>
                <th className="py-3 px-4">Aturan Kerja</th>
                <th className="py-3 px-4">Sumber</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {state.familyMatrix.map((row) => {
                const riskStyle =
                  row.maternityRiskLevel === 'Tinggi'
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : row.maternityRiskLevel === 'Sedang'
                      ? 'bg-amber-50 text-amber-800 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200';
                return (
                  <tr key={row.id} className="hover:bg-slate-50/60 align-top">
                    <td className="py-3.5 px-4">
                      <div className="font-bold text-slate-900 text-sm">{row.country}</div>
                      <div className="text-slate-500 mt-0.5">{row.targetUniversities}</div>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-[200px] leading-relaxed">
                      {row.dependentVisa}
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-[200px] leading-relaxed">
                      {row.housingSupport}
                    </td>
                    <td className="py-3.5 px-4 max-w-[220px] space-y-1.5">
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-semibold ${riskStyle}`}
                      >
                        Risiko Persalinan: {row.maternityRiskLevel}
                      </span>
                      <p className="text-slate-700 leading-relaxed">{row.maternityInsurance}</p>
                    </td>
                    <td className="py-3.5 px-4 text-slate-700 max-w-[190px] leading-relaxed">
                      {row.remoteWorkRule}
                    </td>
                    <td className="py-3.5 px-4">
                      <ExternalLinkSafe
                        url={row.sourceUrl}
                        label={`Verif ${formatDateWIB(row.verifiedAt)}`}
                      />
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Pos Anggaran">
        <form onSubmit={handleAddBudget} className="space-y-4">
          <ThemedInput
            label="Nama Pos Anggaran"
            required
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            placeholder="Contoh: Biaya Terjemahan Akta Lahir"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ThemedSelect
              label="Kategori"
              value={category}
              onChange={(v) => setCategory(v as BudgetItem['category'])}
              options={[
                { value: 'Tes & Sertifikasi', label: 'Tes & Sertifikasi' },
                { value: 'Biaya Aplikasi', label: 'Biaya Aplikasi' },
                { value: 'Legalisasi & Dokumen', label: 'Legalisasi & Dokumen' },
                { value: 'Visa & Medis', label: 'Visa & Medis' },
                { value: 'Dana Darurat Keluarga', label: 'Dana Darurat Keluarga' },
              ]}
            />
            <ThemedDatePicker label="Tanggal Target" value={targetDate} onChange={setTargetDate} />
            <ThemedInput
              label="Estimasi Biaya (IDR)"
              type="number"
              step={100000}
              min={0}
              value={estimatedIdr}
              onChange={(e) => setEstimatedIdr(e.target.value)}
            />
            <ThemedInput
              label="Dana Sudah Tersedia (IDR)"
              type="number"
              step={100000}
              min={0}
              value={actualIdr}
              onChange={(e) => setActualIdr(e.target.value)}
            />
          </div>
          <ThemedTextarea
            label="Catatan"
            rows={2}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setModalOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Simpan Pos
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
