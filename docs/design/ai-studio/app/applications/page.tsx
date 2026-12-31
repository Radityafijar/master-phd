'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { History, LayoutGrid, Plus, Table as TableIcon } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateTimeWIB, formatDateWIB } from '@/lib/domain';
import {
  ExternalLinkSafe,
  LoadingSkeleton,
  Modal,
  PageHeader,
  TierBadge,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import { ThemedCheckbox, ThemedSelect, ThemedTextarea } from '@/components/ui/FormControls';
import type { ApplicationRecord, ApplicationStage } from '@/lib/types';

const STAGES: ApplicationStage[] = [
  'Researching',
  'Shortlisted',
  'Preparing',
  'Ready to Submit',
  'Submitted',
  'Interview',
  'Offer',
  'Rejected',
  'Accepted',
];

export default function ApplicationsPipelinePage() {
  const {
    state,
    hydrated,
    isOwner,
    moveApplicationStage,
    toggleApplicationRequirement,
  } = useApp();

  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [selectedApp, setSelectedApp] = useState<ApplicationRecord | null>(null);
  const [stageNote, setStageNote] = useState('');
  const [nextStage, setNextStage] = useState<ApplicationStage>('Preparing');

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  const activeDetail = selectedApp
    ? state.applications.find((a) => a.id === selectedApp.id) ?? null
    : null;

  const openDetail = (app: ApplicationRecord) => {
    setSelectedApp(app);
    setNextStage(app.stage);
    setStageNote('');
  };

  const handleStageUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDetail) return;
    moveApplicationStage(activeDetail.id, nextStage, stageNote);
    setStageNote('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pipeline Aplikasi per Program"
        description="Pantau perjalanan aplikasi dari Researching hingga Accepted, lengkapi checklist persyaratan, dan simpan riwayat perpindahan tahap."
        actions={
          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg bg-slate-100 p-1">
              <button
                type="button"
                onClick={() => setViewMode('kanban')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold ${
                  viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600'
                }`}
              >
                <LayoutGrid className="w-3.5 h-3.5" />
                <span>Kanban 9 Tahap</span>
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
            {isOwner && (
              <Link
                href="/programs"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah dari Program</span>
              </Link>
            )}
          </div>
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Pipeline Aplikasi" />}

      {viewMode === 'kanban' ? (
        <div className="overflow-x-auto pb-4">
          <div className="flex gap-3.5 min-w-max">
            {STAGES.map((stage) => {
              const items = state.applications.filter((a) => a.stage === stage);
              return (
                <div
                  key={stage}
                  className="w-[260px] shrink-0 rounded-xl border border-slate-200 bg-slate-100/60 p-3 flex flex-col gap-3 min-h-[420px]"
                >
                  <div className="flex items-center justify-between px-1">
                    <span className="text-xs font-bold text-slate-800">{stage}</span>
                    <span className="text-xs font-mono font-semibold tabular-nums text-slate-500">
                      {items.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {items.map((app) => {
                      const doneReqs = app.requirements.filter((r) => r.done).length;
                      return (
                        <article
                          key={app.id}
                          className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-mono text-[11px] text-slate-400">
                              {app.programKey}
                            </span>
                            <TierBadge tier={app.tier} />
                          </div>
                          <div>
                            <h3 className="text-sm font-bold text-slate-900">{app.university}</h3>
                            <p className="text-xs text-slate-600 mt-0.5">{app.programTitle}</p>
                          </div>
                          <div className="text-[11px] text-slate-500 space-y-1">
                            <div>
                              Deadline:{' '}
                              <span className="font-mono font-semibold tabular-nums text-slate-800">
                                {formatDateWIB(app.deadline)}
                              </span>
                            </div>
                            <div className="font-mono tabular-nums">
                              Syarat: {doneReqs}/{app.requirements.length} selesai
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => openDetail(app)}
                            className="w-full rounded-lg border border-slate-200 bg-slate-50 hover:bg-indigo-50 hover:border-indigo-200 hover:text-indigo-700 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
                          >
                            Syarat &amp; Riwayat ({app.history.length})
                          </button>
                        </article>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[820px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Program</th>
                <th className="py-3 px-4">Tier</th>
                <th className="py-3 px-4">Tahap</th>
                <th className="py-3 px-4">Deadline (WIB)</th>
                <th className="py-3 px-4">Syarat</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {state.applications.map((app) => {
                const doneReqs = app.requirements.filter((r) => r.done).length;
                return (
                  <tr key={app.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">{app.university}</div>
                      <div className="text-slate-500 mt-0.5">{app.programTitle}</div>
                    </td>
                    <td className="py-3.5 px-4">
                      <TierBadge tier={app.tier} />
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-indigo-700">{app.stage}</td>
                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      {formatDateWIB(app.deadline)}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums">
                      {doneReqs}/{app.requirements.length}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => openDetail(app)}
                        className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-700 hover:bg-indigo-50"
                      >
                        Kelola
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Application Detail, Requirements & Stage History Modal */}
      <Modal
        open={Boolean(activeDetail)}
        onClose={() => setSelectedApp(null)}
        title={activeDetail ? `${activeDetail.university} — ${activeDetail.programTitle}` : ''}
        description={activeDetail ? `Skema beasiswa: ${activeDetail.scholarshipPlan}` : ''}
        maxWidth="max-w-2xl"
      >
        {activeDetail && (
          <div className="space-y-6">
            {isOwner && (
              <form
                onSubmit={handleStageUpdate}
                className="rounded-xl border border-indigo-200/80 bg-indigo-50/30 p-4 space-y-3"
              >
                <div className="text-xs font-bold text-indigo-950">Pindahkan Tahap Pipeline</div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <ThemedSelect
                    label="Tahap Baru"
                    value={nextStage}
                    onChange={(v) => setNextStage(v as ApplicationStage)}
                    options={STAGES.map((s) => ({ value: s, label: s }))}
                  />
                  <div className="flex items-end">
                    <button
                      type="submit"
                      className="w-full h-10 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
                    >
                      Simpan Perpindahan Tahap
                    </button>
                  </div>
                </div>
                <ThemedTextarea
                  label="Catatan Perubahan Tahap"
                  rows={2}
                  value={stageNote}
                  onChange={(e) => setStageNote(e.target.value)}
                  placeholder="Contoh: Semua 3 LoR sudah terunggah, siap submit minggu depan..."
                />
              </form>
            )}

            <div className="space-y-2.5">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold text-slate-800">Checklist Persyaratan</h3>
                <ExternalLinkSafe url={activeDetail.portalUrl} label="Buka Portal Admisi" />
              </div>
              <div className="space-y-2">
                {activeDetail.requirements.map((req) => (
                  <div
                    key={req.id}
                    className="rounded-lg border border-slate-200 bg-white px-3 py-2"
                  >
                    <ThemedCheckbox
                      checked={req.done}
                      disabled={!isOwner}
                      onChange={() => toggleApplicationRequirement(activeDetail.id, req.id)}
                      label={req.label}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <History className="w-3.5 h-3.5 text-indigo-600" />
                <span>Riwayat Perpindahan Tahap</span>
              </h3>
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-slate-50/50 px-3">
                {activeDetail.history.map((ev) => (
                  <div key={ev.id} className="py-2.5 text-xs space-y-0.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold text-slate-900">
                        {ev.fromStage ? `${ev.fromStage} → ${ev.toStage}` : `Dimulai di ${ev.toStage}`}
                      </span>
                      <span className="font-mono text-slate-400">
                        {formatDateTimeWIB(ev.changedAt)}
                      </span>
                    </div>
                    <p className="text-slate-600">{ev.note}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
