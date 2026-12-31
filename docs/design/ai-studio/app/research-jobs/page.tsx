'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ArrowRight, Bot, Play, Plus, ShieldCheck } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateTimeWIB } from '@/lib/domain';
import {
  LoadingSkeleton,
  Modal,
  PageHeader,
  PendingReviewBadge,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import {
  ThemedDatePicker,
  ThemedInput,
  ThemedSelect,
  ThemedTextarea,
} from '@/components/ui/FormControls';
import type { ResearchJob, ResearchJobStatus, ReviewItem } from '@/lib/types';

const STATUS_BADGE: Record<ResearchJobStatus, string> = {
  DRAFT: 'bg-slate-100 text-slate-600 border-slate-200',
  QUEUED: 'bg-blue-50 text-blue-700 border-blue-200',
  DISPATCHED: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  IN_PROGRESS: 'bg-violet-50 text-violet-700 border-violet-200',
  RESULTS_RECEIVED: 'bg-amber-50 text-amber-800 border-amber-200',
  IN_REVIEW: 'bg-orange-50 text-orange-700 border-orange-200',
  COMPLETED: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  FAILED: 'bg-rose-50 text-rose-700 border-rose-200',
  CANCELLED: 'bg-slate-100 text-slate-500 border-slate-200',
};

export default function ResearchJobsPage() {
  const { state, hydrated, isOwner, addResearchJob, addIncomingReviewItem, pushToast } = useApp();
  const [modalOpen, setModalOpen] = useState(false);

  // Create Job Form
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [targetType, setTargetType] = useState<ResearchJob['targetType']>('program');
  const [targetKey, setTargetKey] = useState('PRG-038');
  const [priority, setPriority] = useState<ResearchJob['priority']>('P1');
  const [formError, setFormError] = useState('');

  // Live HMAC Worker Simulator state
  const [simJobId, setSimJobId] = useState(state.researchJobs[2]?.id ?? 'job-125');
  const [simMode, setSimMode] = useState<
    'valid' | 'invalid_signature' | 'expired_timestamp' | 'missing_source'
  >('valid');
  const [simDeadline, setSimDeadline] = useState('2028-01-05');
  const [simSummary, setSimSummary] = useState(
    'Verifikasi terbaru dari worker: estimasi Fall 2028 Round 2 jatuh pada 5 Jan 2028.',
  );
  const [simIdemKey, setSimIdemKey] = useState('');
  const [simLoading, setSimLoading] = useState(false);
  const [simResult, setSimResult] = useState<{
    httpStatus: number;
    mode: string;
    signedHeaders: Record<string, string>;
    response: Record<string, unknown>;
  } | null>(null);

  const handleCreateJob = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim() || !instructions.trim()) {
      setFormError('Judul permintaan dan instruksi worker wajib diisi.');
      return;
    }
    const created = addResearchJob({
      title: title.trim(),
      instructions: instructions.trim(),
      targetType,
      targetKey: targetKey.trim() || 'PRG-001',
      priority,
      workerClientId: state.workerClients[0]?.id ?? 'wc-1',
    });
    if (created) {
      setSimJobId(created.id);
    }
    setTitle('');
    setInstructions('');
    setModalOpen(false);
  };

  const handleRunSimulation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isOwner) return;
    setSimLoading(true);
    try {
      const targetJob = state.researchJobs.find((j) => j.id === simJobId);
      const res = await fetch('/api/worker/simulate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: simMode,
          jobId: simJobId,
          externalKey: targetJob?.targetKey || 'PRG-038',
          entity: targetJob?.targetType === 'scholarship' ? 'scholarship' : 'program',
          proposedDeadline: simDeadline,
          summary: simSummary,
          idempotencyKey: simIdemKey.trim() || undefined,
        }),
      });
      const json = await res.json();
      setSimResult(json);

      if (json.httpStatus === 202 && Array.isArray(json.response?.reviewRecords)) {
        for (const rec of json.response.reviewRecords as ReviewItem[]) {
          addIncomingReviewItem(rec);
        }
        pushToast('Ingest 202 diterima! Usulan masuk Review Queue (data live belum berubah).');
      } else {
        pushToast(`Endpoint /api/worker/ingest menolak dengan HTTP ${json.httpStatus}.`, 'warning');
      }
    } catch {
      pushToast('Gagal menghubungi endpoint worker.', 'error');
    } finally {
      setSimLoading(false);
    }
  };

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Research Jobs (Worker AI)"
        description="Buat permintaan riset untuk worker eksternal (polling / webhook) dan pantau siklus hidup QUEUED → IN_PROGRESS → IN_REVIEW → COMPLETED."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/review"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <ShieldCheck className="w-3.5 h-3.5 text-orange-600" />
              <span>Buka Review Queue</span>
            </Link>
            {isOwner && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Buat Research Job</span>
              </button>
            )}
          </div>
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Research Jobs" />}

      {/* Jobs Table */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[880px]">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
              <th className="py-3 px-4">Job &amp; Instruksi Worker</th>
              <th className="py-3 px-4">Target</th>
              <th className="py-3 px-4">Prioritas</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4">Diperbarui (WIB)</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {state.researchJobs.map((job) => (
              <tr key={job.id} className="hover:bg-slate-50/70">
                <td className="py-3.5 px-4 max-w-md">
                  <div className="flex items-center gap-2">
                    <Bot className="w-4 h-4 text-indigo-500 shrink-0" />
                    <span className="font-semibold text-slate-900 text-sm">{job.title}</span>
                  </div>
                  <p className="text-slate-600 mt-1 leading-relaxed">{job.instructions}</p>
                  {job.errorMessage && (
                    <p className="text-rose-600 font-medium mt-1">Error: {job.errorMessage}</p>
                  )}
                </td>
                <td className="py-3.5 px-4">
                  <div className="font-mono font-semibold text-slate-900">{job.targetKey}</div>
                  <div className="text-slate-500">{job.targetType}</div>
                </td>
                <td className="py-3.5 px-4 font-semibold text-slate-800">{job.priority}</td>
                <td className="py-3.5 px-4">
                  <span
                    className={`inline-flex px-2 py-0.5 rounded-md border text-[11px] font-mono font-semibold ${STATUS_BADGE[job.status]}`}
                  >
                    {job.status}
                  </span>
                </td>
                <td className="py-3.5 px-4 font-mono tabular-nums text-slate-500">
                  {formatDateTimeWIB(job.updatedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      {/* Interactive Server-Signed HMAC Worker Ingest Tester */}
      {isOwner && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900">
                Uji Endpoint Ingest Worker (HMAC-SHA256 + Idempotency)
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Kirim payload uji bertanda tangan ke <code className="font-mono">/api/worker/ingest</code> untuk menguji verifikasi HMAC, penolakan 401/422, dan antrean Review Queue.
              </p>
            </div>
            <PendingReviewBadge label="Tidak Mengubah Data Live" />
          </div>

          <form onSubmit={handleRunSimulation} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <ThemedSelect
                label="Pilih Research Job"
                value={simJobId}
                onChange={setSimJobId}
                options={state.researchJobs.map((j) => ({
                  value: j.id,
                  label: `${j.targetKey} — ${j.title.slice(0, 32)}`,
                }))}
              />
              <ThemedSelect
                label="Skenario Uji Keamanan"
                value={simMode}
                onChange={(v) => setSimMode(v as typeof simMode)}
                options={[
                  { value: 'valid', label: 'HMAC Valid → 202 Review Queue' },
                  { value: 'invalid_signature', label: 'Signature Salah → Tolak 401' },
                  { value: 'expired_timestamp', label: 'Timestamp > 5 mnt → Tolak 401' },
                  { value: 'missing_source', label: 'sourceUrl Kosong → Tolak 422' },
                ]}
              />
              <ThemedDatePicker
                label="Usulan Tanggal Baru"
                value={simDeadline}
                onChange={setSimDeadline}
              />
              <ThemedInput
                label="Idempotency-Key (Opsional)"
                value={simIdemKey}
                onChange={(e) => setSimIdemKey(e.target.value)}
                placeholder="Kosongkan untuk auto-unik"
              />
            </div>

            <ThemedInput
              label="Ringkasan Hasil Riset Worker"
              value={simSummary}
              onChange={(e) => setSimSummary(e.target.value)}
            />

            <div className="flex items-center justify-between gap-3 flex-wrap">
              <button
                type="submit"
                disabled={simLoading}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <Play className="w-3.5 h-3.5" />
                <span>{simLoading ? 'Mengirim ke /api/worker/ingest...' : 'Jalankan Uji Ingest Worker'}</span>
              </button>

              {simResult?.httpStatus === 202 && (
                <Link
                  href="/review"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-700 hover:text-indigo-900"
                >
                  <span>Tinjau Hasil di Review Queue</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              )}
            </div>
          </form>

          {simResult && (
            <div className="rounded-xl border border-slate-200 bg-slate-900 text-slate-100 p-4 text-xs font-mono space-y-2 overflow-x-auto">
              <div className="flex items-center justify-between text-slate-300">
                <span>POST /api/worker/ingest</span>
                <span
                  className={`px-2 py-0.5 rounded font-bold ${
                    simResult.httpStatus === 202
                      ? 'bg-emerald-500/20 text-emerald-300'
                      : 'bg-rose-500/20 text-rose-300'
                  }`}
                >
                  HTTP {simResult.httpStatus}
                </span>
              </div>
              <pre className="text-[11px] leading-relaxed whitespace-pre-wrap">
                {JSON.stringify(
                  {
                    headers: simResult.signedHeaders,
                    body: simResult.response,
                  },
                  null,
                  2,
                )}
              </pre>
            </div>
          )}
        </section>
      )}

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Buat Research Job Baru">
        <form onSubmit={handleCreateJob} className="space-y-4">
          <ThemedInput
            label="Judul Permintaan Riset"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Verifikasi deadline UNSW Term 3 2027"
          />
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <ThemedSelect
              label="Tipe Target"
              value={targetType}
              onChange={(v) => setTargetType(v as ResearchJob['targetType'])}
              options={[
                { value: 'program', label: 'Program' },
                { value: 'scholarship', label: 'Beasiswa' },
                { value: 'deadline', label: 'Deadline' },
                { value: 'requirement', label: 'Syarat' },
                { value: 'source', label: 'Sumber' },
              ]}
            />
            <ThemedInput
              label="Target Key"
              required
              value={targetKey}
              onChange={(e) => setTargetKey(e.target.value)}
              placeholder="PRG-038 / SCH-AAS-2028"
            />
            <ThemedSelect
              label="Prioritas"
              value={priority}
              onChange={(v) => setPriority(v as ResearchJob['priority'])}
              options={[
                { value: 'P1', label: 'P1 — Kritis' },
                { value: 'P2', label: 'P2 — Menengah' },
                { value: 'P3', label: 'P3 — Rendah' },
              ]}
            />
          </div>
          <ThemedTextarea
            label="Instruksi Lengkap untuk Worker AI"
            required
            rows={4}
            value={instructions}
            onChange={(e) => setInstructions(e.target.value)}
            placeholder="Jelaskan halaman resmi yang harus dicek dan fakta spesifik yang perlu dilaporkan beserta sourceUrl..."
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
              Terbitkan ke Antrean (QUEUED)
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
