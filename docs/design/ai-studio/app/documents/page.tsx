'use client';

import React, { useMemo, useState } from 'react';
import { Link as LinkIcon, Plus } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { computeDocumentProgress, formatDateWIB } from '@/lib/domain';
import {
  EmptyState,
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
import type { DocumentItem, DocumentStatus } from '@/lib/types';

const DOC_STATUSES: DocumentStatus[] = [
  'Not Started',
  'In Progress',
  'Draft Ready',
  'Submitted',
  'Verified',
];

const STATUS_STYLE: Record<DocumentStatus, string> = {
  'Not Started': 'bg-slate-100 text-slate-600 border-slate-200',
  'In Progress': 'bg-blue-50 text-blue-700 border-blue-200',
  'Draft Ready': 'bg-amber-50 text-amber-800 border-amber-200',
  Submitted: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Verified: 'bg-emerald-50 text-emerald-700 border-emerald-200',
};

export default function DocumentsPage() {
  const { state, hydrated, isOwner, addDocument, updateDocumentStatus, updateDocumentUrl } = useApp();

  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [linkDocId, setLinkDocId] = useState<string | null>(null);
  const [linkUrl, setLinkUrl] = useState('');

  // Form
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<DocumentItem['category']>('Esai & Riset');
  const [dueDate, setDueDate] = useState('2027-02-15');
  const [relatedPrograms, setRelatedPrograms] = useState('KAUST, TU Delft');
  const [fileUrl, setFileUrl] = useState('');
  const [notes, setNotes] = useState('');
  const [formError, setFormError] = useState('');

  const progress = useMemo(() => computeDocumentProgress(state.documents), [state.documents]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.documents.filter((d) => {
      if (categoryFilter !== 'ALL' && d.category !== categoryFilter) return false;
      if (statusFilter !== 'ALL' && d.status !== statusFilter) return false;
      if (q && !`${d.title} ${d.relatedPrograms} ${d.notes}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [state.documents, categoryFilter, statusFilter, search]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim()) {
      setFormError('Nama dokumen wajib diisi.');
      return;
    }
    addDocument({
      title: title.trim(),
      category,
      status: 'Not Started',
      dueDate: dueDate || '2027-03-01',
      fileUrl: fileUrl.trim(),
      version: 'v0.1',
      relatedPrograms: relatedPrograms.trim() || 'Semua Program',
      notes: notes.trim(),
    });
    setTitle('');
    setFileUrl('');
    setNotes('');
    setAddOpen(false);
  };

  if (!hydrated) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Checklist Dokumen Aplikasi & Keluarga"
        description={`Progres kesiapan dokumen: ${progress.ready}/${progress.total} (${progress.percent}%) sudah Draft Ready, Submitted, atau Verified.`}
        actions={
          isOwner ? (
            <button
              type="button"
              onClick={() => setAddOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Dokumen</span>
            </button>
          ) : null
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Dokumen" />}

      {/* Filter Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <ThemedInput
          type="search"
          aria-label="Cari dokumen"
          placeholder="Cari SOP, Transkrip, Paspor, LoR..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
        />
        <ThemedSelect
          ariaLabel="Filter Kategori Dokumen"
          value={categoryFilter}
          onChange={setCategoryFilter}
          options={[
            { value: 'ALL', label: 'Semua Kategori' },
            { value: 'Akademik', label: 'Akademik' },
            { value: 'Esai & Riset', label: 'Esai & Riset' },
            { value: 'Rekomendasi', label: 'Rekomendasi' },
            { value: 'Identitas & Keluarga', label: 'Identitas & Keluarga' },
            { value: 'Beasiswa', label: 'Beasiswa' },
          ]}
        />
        <ThemedSelect
          ariaLabel="Filter Status Dokumen"
          value={statusFilter}
          onChange={setStatusFilter}
          options={[
            { value: 'ALL', label: 'Semua Status' },
            ...DOC_STATUSES.map((s) => ({ value: s, label: s })),
          ]}
        />
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada dokumen cocok"
          description="Reset filter untuk menampilkan seluruh checklist dokumen."
          actionLabel="Reset Filter"
          onAction={() => {
            setSearch('');
            setCategoryFilter('ALL');
            setStatusFilter('ALL');
          }}
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[880px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Dokumen &amp; Catatan</th>
                <th className="py-3 px-4">Kategori</th>
                <th className="py-3 px-4">Target Selesai</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Tautan Berkas</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50/60">
                  <td className="py-3.5 px-4 max-w-sm">
                    <div className="font-semibold text-slate-900 text-sm">{doc.title}</div>
                    <div className="text-slate-500 mt-0.5">
                      {doc.relatedPrograms} · <span className="font-mono">{doc.version}</span>
                    </div>
                    {doc.notes && <p className="text-slate-500 mt-1">{doc.notes}</p>}
                  </td>
                  <td className="py-3.5 px-4 text-slate-700 font-medium">{doc.category}</td>
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-800">
                    {formatDateWIB(doc.dueDate)}
                  </td>
                  <td className="py-3.5 px-4 w-48">
                    {isOwner ? (
                      <ThemedSelect
                        ariaLabel={`Ubah status ${doc.title}`}
                        value={doc.status}
                        onChange={(val) => updateDocumentStatus(doc.id, val as DocumentStatus)}
                        options={DOC_STATUSES.map((s) => ({ value: s, label: s }))}
                      />
                    ) : (
                      <span
                        className={`inline-flex px-2 py-0.5 rounded-md border font-semibold ${STATUS_STYLE[doc.status]}`}
                      >
                        {doc.status}
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="flex items-center gap-2">
                      {doc.fileUrl ? (
                        <ExternalLinkSafe url={doc.fileUrl} label="Buka Berkas" />
                      ) : (
                        <span className="text-slate-400">Belum ditautkan</span>
                      )}
                      {isOwner && (
                        <button
                          type="button"
                          onClick={() => {
                            setLinkDocId(doc.id);
                            setLinkUrl(doc.fileUrl);
                          }}
                          aria-label={`Ubah tautan ${doc.title}`}
                          className="p-1 rounded hover:bg-slate-100 text-slate-500 hover:text-indigo-600"
                        >
                          <LinkIcon className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal Tambah Dokumen */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Tambah Item Dokumen">
        <form onSubmit={handleAdd} className="space-y-4">
          <ThemedInput
            label="Nama Dokumen"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Motivation Letter TU Delft"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ThemedSelect
              label="Kategori"
              value={category}
              onChange={(v) => setCategory(v as DocumentItem['category'])}
              options={[
                { value: 'Akademik', label: 'Akademik' },
                { value: 'Esai & Riset', label: 'Esai & Riset' },
                { value: 'Rekomendasi', label: 'Rekomendasi' },
                { value: 'Identitas & Keluarga', label: 'Identitas & Keluarga' },
                { value: 'Beasiswa', label: 'Beasiswa' },
              ]}
            />
            <ThemedDatePicker label="Target Selesai" value={dueDate} onChange={setDueDate} />
          </div>
          <ThemedInput
            label="Program Terkait"
            value={relatedPrograms}
            onChange={(e) => setRelatedPrograms(e.target.value)}
          />
          <ThemedInput
            label="URL Berkas (Opsional)"
            type="url"
            value={fileUrl}
            onChange={(e) => setFileUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
          />
          <ThemedTextarea
            label="Catatan"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          {formError && <p className="text-xs font-medium text-rose-600">{formError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Simpan Dokumen
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Edit Tautan */}
      <Modal
        open={Boolean(linkDocId)}
        onClose={() => setLinkDocId(null)}
        title="Perbarui Tautan File Dokumen"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (linkDocId) updateDocumentUrl(linkDocId, linkUrl.trim());
            setLinkDocId(null);
          }}
          className="space-y-4"
        >
          <ThemedInput
            label="URL Google Drive / Cloud"
            type="url"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
            placeholder="https://drive.google.com/..."
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setLinkDocId(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Simpan Tautan
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
