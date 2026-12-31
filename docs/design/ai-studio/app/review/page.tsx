'use client';

import React, { useMemo, useState } from 'react';
import { Check, Edit3, X } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { computeRecordDiff, formatDateTimeWIB, formatDateWIB } from '@/lib/domain';
import {
  ConfidenceBadge,
  EmptyState,
  ExternalLinkSafe,
  LoadingSkeleton,
  Modal,
  PageHeader,
  PendingReviewBadge,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import { ThemedInput, ThemedSelect, ThemedTextarea } from '@/components/ui/FormControls';
import type { ReviewItem } from '@/lib/types';

export default function ReviewQueuePage() {
  const { state, hydrated, isOwner, approveReviewItem, rejectReviewItem } = useApp();
  const [statusFilter, setStatusFilter] = useState<'PENDING_REVIEW' | 'ALL' | 'APPROVED' | 'REJECTED'>(
    'PENDING_REVIEW',
  );

  // Edit & Approve modal state
  const [editingItem, setEditingItem] = useState<ReviewItem | null>(null);
  const [editedFields, setEditedFields] = useState<Record<string, string>>({});
  const [editNote, setEditNote] = useState('');

  // Reject modal state
  const [rejectingItem, setRejectingItem] = useState<ReviewItem | null>(null);
  const [rejectReason, setRejectReason] = useState('');

  const filtered = useMemo(() => {
    return state.reviewItems.filter((item) =>
      statusFilter === 'ALL' ? true : item.status === statusFilter,
    );
  }, [state.reviewItems, statusFilter]);

  const openEditApprove = (item: ReviewItem) => {
    setEditingItem(item);
    const init: Record<string, string> = {};
    for (const [k, v] of Object.entries(item.proposedData)) {
      init[k] = v === null || v === undefined ? '' : String(v);
    }
    setEditedFields(init);
    setEditNote('');
  };

  const handleConfirmEditApprove = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingItem) return;
    approveReviewItem(editingItem.id, editedFields, editNote.trim() || 'Diedit & disetujui Owner');
    setEditingItem(null);
  };

  const handleConfirmReject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rejectingItem) return;
    rejectReviewItem(rejectingItem.id, rejectReason.trim() || 'Sumber kurang meyakinkan');
    setRejectingItem(null);
    setRejectReason('');
  };

  if (!hydrated) return <LoadingSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Review Queue (Usulan Worker AI)"
        description="Tidak ada data hasil ingest worker yang tayang ke tabel live sebelum Owner meninjau diff lama vs usulan baru serta memverifikasi sumber."
        actions={
          <ThemedSelect
            ariaLabel="Filter Status Review"
            value={statusFilter}
            onChange={(v) => setStatusFilter(v as typeof statusFilter)}
            className="w-52"
            options={[
              { value: 'PENDING_REVIEW', label: 'Menunggu Review' },
              { value: 'ALL', label: 'Semua Status' },
              { value: 'APPROVED', label: 'Disetujui' },
              { value: 'REJECTED', label: 'Ditolak' },
            ]}
          />
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Review Queue" />}

      {filtered.length === 0 ? (
        <EmptyState
          title="Antrean review bersih"
          description="Tidak ada usulan data pada filter status ini. Anda dapat melihat semua riwayat atau menjalankan Research Job baru."
          actionLabel="Tampilkan Semua Riwayat"
          onAction={() => setStatusFilter('ALL')}
        />
      ) : (
        <div className="space-y-5">
          {filtered.map((item) => {
            const diffRows = computeRecordDiff(item.beforeData, item.proposedData);
            const isPending = item.status === 'PENDING_REVIEW';
            return (
              <article
                key={item.id}
                className="rounded-xl border border-slate-200 bg-white overflow-hidden"
              >
                <div className="px-5 py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      {isPending ? (
                        <PendingReviewBadge label="PENDING_REVIEW" />
                      ) : (
                        <span
                          className={`px-2 py-0.5 rounded-md border font-semibold ${
                            item.status === 'APPROVED'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {item.status}
                        </span>
                      )}
                      <span className="font-mono font-semibold text-slate-800">
                        {item.entity.toUpperCase()} · {item.externalKey}
                      </span>
                      <span className="text-slate-400">Batch {item.batchId}</span>
                      <ConfidenceBadge confidence={item.confidence} />
                    </div>
                    <p className="text-sm font-medium text-slate-900">{item.summary}</p>
                    <div className="flex items-center gap-3 flex-wrap text-xs text-slate-500">
                      <ExternalLinkSafe url={item.sourceUrl} label={item.sourceUrl} />
                      <span>·</span>
                      <span className="font-mono tabular-nums">
                        Verif: {formatDateWIB(item.verifiedAt)}
                      </span>
                      <span>·</span>
                      <span className="font-mono tabular-nums">
                        Diterima: {formatDateTimeWIB(item.createdAt)}
                      </span>
                    </div>
                  </div>

                  {isOwner && isPending && (
                    <div className="flex items-center gap-2 shrink-0 flex-wrap">
                      <button
                        type="button"
                        onClick={() => approveReviewItem(item.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition-colors"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Setujui</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditApprove(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-2 text-xs font-semibold text-indigo-700 hover:bg-indigo-100 transition-colors"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        <span>Edit &amp; Setujui</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setRejectingItem(item);
                          setRejectReason('');
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 transition-colors"
                      >
                        <X className="w-3.5 h-3.5" />
                        <span>Tolak</span>
                      </button>
                    </div>
                  )}
                </div>

                {/* Diff Table (Data Lama vs Usulan Baru) */}
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[680px]">
                    <thead>
                      <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-semibold text-slate-500">
                        <th className="py-2.5 px-5 w-44">Field</th>
                        <th className="py-2.5 px-5">Data Live Saat Ini (Lama)</th>
                        <th className="py-2.5 px-5">Usulan Worker (Baru)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-xs">
                      {diffRows.map((row) => (
                        <tr key={row.field} className={row.changed ? 'bg-amber-50/25' : ''}>
                          <td className="py-2.5 px-5 font-mono font-semibold text-slate-700">
                            {row.field}
                          </td>
                          <td className="py-2.5 px-5 text-slate-500">
                            <span className={row.changed ? 'line-through decoration-rose-400' : ''}>
                              {row.beforeValue}
                            </span>
                          </td>
                          <td className="py-2.5 px-5 font-medium text-slate-900">
                            <span
                              className={
                                row.changed
                                  ? 'bg-emerald-50 text-emerald-900 px-1.5 py-0.5 rounded'
                                  : ''
                              }
                            >
                              {row.afterValue}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {item.reviewerNote && (
                  <div className="px-5 py-2.5 bg-slate-50 border-t border-slate-100 text-xs text-slate-600">
                    <strong>Catatan Reviewer:</strong> {item.reviewerNote}
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Edit & Setujui */}
      <Modal
        open={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title={`Edit & Setujui (${editingItem?.externalKey ?? ''})`}
        description="Sesuaikan nilai usulan sebelum diterapkan ke tabel live dan dicatat ke Audit Log."
      >
        <form onSubmit={handleConfirmEditApprove} className="space-y-4">
          {Object.entries(editedFields).map(([key, val]) => (
            <ThemedInput
              key={key}
              label={key}
              value={val}
              onChange={(e) =>
                setEditedFields((prev) => ({ ...prev, [key]: e.target.value }))
              }
            />
          ))}
          <ThemedTextarea
            label="Catatan Persetujuan"
            rows={2}
            value={editNote}
            onChange={(e) => setEditNote(e.target.value)}
            placeholder="Alasan penyesuaian data..."
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Terapkan &amp; Setujui
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Tolak */}
      <Modal
        open={Boolean(rejectingItem)}
        onClose={() => setRejectingItem(null)}
        title={`Tolak Usulan (${rejectingItem?.externalKey ?? ''})`}
        description="Data live tidak akan diubah dan alasan penolakan dicatat di Audit Log."
      >
        <form onSubmit={handleConfirmReject} className="space-y-4">
          <ThemedTextarea
            label="Alasan Penolakan"
            required
            rows={3}
            value={rejectReason}
            onChange={(e) => setRejectReason(e.target.value)}
            placeholder="Contoh: Tanggal pada halaman resmi belum dikonfirmasi untuk Fall 2028..."
          />
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setRejectingItem(null)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-700"
            >
              Konfirmasi Tolak
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
