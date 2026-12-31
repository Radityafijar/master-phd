'use client';

import React, { useMemo, useState } from 'react';
import { Mail, Plus } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateWIB } from '@/lib/domain';
import {
  EmptyState,
  ExternalLinkSafe,
  LoadingSkeleton,
  Modal,
  PageHeader,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import { ThemedInput, ThemedSelect, ThemedTextarea } from '@/components/ui/FormControls';
import type { SupervisorStatus } from '@/lib/types';

const SUP_STATUSES: SupervisorStatus[] = [
  'Target Riset',
  'Draft Email',
  'Email Terkirim',
  'Follow-up',
  'Dibalas Positif',
  'Jadwal Meeting',
  'Tidak Tersedia',
];

export default function SupervisorsPage() {
  const { state, hydrated, isOwner, addSupervisor, updateSupervisorStatus } = useApp();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [modalOpen, setModalOpen] = useState(false);

  const [name, setName] = useState('');
  const [university, setUniversity] = useState('KAUST');
  const [programKey, setProgramKey] = useState('PRG-001');
  const [labName, setLabName] = useState('');
  const [researchFocus, setResearchFocus] = useState('');
  const [email, setEmail] = useState('');
  const [nextAction, setNextAction] = useState('');
  const [profileUrl, setProfileUrl] = useState('https://');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.supervisors.filter((s) => {
      if (statusFilter !== 'ALL' && s.status !== statusFilter) return false;
      if (q && !`${s.name} ${s.university} ${s.labName} ${s.researchFocus}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.supervisors, search, statusFilter]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!name.trim() || !university.trim()) {
      setFormError('Nama profesor dan universitas wajib diisi.');
      return;
    }
    addSupervisor({
      name: name.trim(),
      university: university.trim(),
      programKey,
      labName: labName.trim() || 'Lab Riset',
      researchFocus: researchFocus.trim() || 'Computer Science & AI',
      email: email.trim() || '—',
      status: 'Target Riset',
      lastContactDate: '—',
      nextAction: nextAction.trim() || 'Baca 2 publikasi terbaru & siapkan email outreach',
      profileUrl: profileUrl.trim(),
      notes: notes.trim(),
    });
    setName('');
    setLabName('');
    setResearchFocus('');
    setEmail('');
    setNextAction('');
    setNotes('');
    setModalOpen(false);
  };

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Supervisor Outreach Tracker"
        description="Daftar calon pembimbing riset di KAUST, TU Delft, DTU, ANU, dan MBZUAI beserta status korespondensi serta tindak lanjut."
        actions={
          isOwner ? (
            <button
              type="button"
              onClick={() => setModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Supervisor</span>
            </button>
          ) : null
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Supervisor Outreach" />}

      <section className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <ThemedInput
          type="search"
          aria-label="Cari calon supervisor"
          placeholder="Cari nama profesor, lab, atau topik riset..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
        />
        <ThemedSelect
          ariaLabel="Filter Status Outreach"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'ALL', label: 'Semua Status Outreach' },
            ...SUP_STATUSES.map((s) => ({ value: s, label: s })),
          ]}
        />
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada calon supervisor cocok"
          description="Reset filter untuk menampilkan seluruh daftar outreach."
          actionLabel="Reset Filter"
          onAction={() => {
            setSearch('');
            setStatusFilter('ALL');
          }}
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[940px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Profesor &amp; Lab</th>
                <th className="py-3 px-4">Fokus Riset</th>
                <th className="py-3 px-4">Status Outreach</th>
                <th className="py-3 px-4">Kontak Terakhir</th>
                <th className="py-3 px-4">Aksi Berikutnya</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((sup) => (
                <tr key={sup.id} className="hover:bg-slate-50/70">
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900 text-sm">{sup.name}</div>
                    <div className="text-slate-600 mt-0.5">
                      {sup.university} · {sup.labName}
                    </div>
                    <div className="mt-1 flex items-center gap-3">
                      <span className="inline-flex items-center gap-1 text-slate-500 font-mono">
                        <Mail className="w-3 h-3" />
                        {sup.email}
                      </span>
                      <ExternalLinkSafe url={sup.profileUrl} label="Profil" />
                    </div>
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 max-w-xs">{sup.researchFocus}</td>
                  <td className="py-3.5 px-4 w-48">
                    {isOwner ? (
                      <ThemedSelect
                        ariaLabel={`Status outreach ${sup.name}`}
                        value={sup.status}
                        onChange={(val) => updateSupervisorStatus(sup.id, val as SupervisorStatus)}
                        options={SUP_STATUSES.map((s) => ({ value: s, label: s }))}
                      />
                    ) : (
                      <span className="font-semibold text-indigo-700">{sup.status}</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-700">
                    {sup.lastContactDate === '—' ? 'Belum dikontak' : formatDateWIB(sup.lastContactDate)}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 max-w-xs">
                    <div className="font-medium text-slate-900">{sup.nextAction}</div>
                    {sup.notes && <div className="text-slate-500 mt-0.5">{sup.notes}</div>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Tambah Calon Supervisor">
        <form onSubmit={handleAdd} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ThemedInput
              label="Nama Lengkap & Gelar"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Contoh: Prof. Panos Kalnis"
            />
            <ThemedInput
              label="Universitas"
              required
              value={university}
              onChange={(e) => setUniversity(e.target.value)}
            />
            <ThemedInput
              label="Nama Lab / Departemen"
              value={labName}
              onChange={(e) => setLabName(e.target.value)}
            />
            <ThemedSelect
              label="Program Terkait"
              value={programKey}
              onChange={setProgramKey}
              options={state.programs.map((p) => ({
                value: p.externalKey,
                label: `${p.externalKey} — ${p.university}`,
              }))}
            />
            <ThemedInput
              label="Email Akademik"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <ThemedInput
              label="URL Profil Fakultas"
              type="url"
              value={profileUrl}
              onChange={(e) => setProfileUrl(e.target.value)}
            />
          </div>
          <ThemedInput
            label="Fokus Riset"
            value={researchFocus}
            onChange={(e) => setResearchFocus(e.target.value)}
            placeholder="Distributed ML, Systems, Cloud..."
          />
          <ThemedInput
            label="Aksi Berikutnya"
            value={nextAction}
            onChange={(e) => setNextAction(e.target.value)}
          />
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
              Simpan Supervisor
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
