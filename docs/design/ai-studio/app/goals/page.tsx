'use client';

import React, { useState } from 'react';
import { Plus, Target } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateWIB } from '@/lib/domain';
import { LoadingSkeleton, Modal, PageHeader, ViewerReadOnlyNotice } from '@/components/ui/CommonUI';
import {
  ThemedDatePicker,
  ThemedInput,
  ThemedSelect,
  ThemedSlider,
  ThemedTextarea,
} from '@/components/ui/FormControls';
import type { Goal, Milestone } from '@/lib/types';

export default function GoalsPage() {
  const { state, hydrated, isOwner, addGoal, addMilestone, updateMilestoneProgress } = useApp();

  const [goalModal, setGoalModal] = useState(false);
  const [msModal, setMsModal] = useState(false);

  // Goal Form
  const [gTitle, setGTitle] = useState('');
  const [gHorizon, setGHorizon] = useState('Q1 2027 – Q4 2027');
  const [gPriority, setGPriority] = useState<Goal['priority']>('P1');
  const [gDesc, setGDesc] = useState('');
  const [gError, setGError] = useState('');

  // Milestone Form
  const [mGoalId, setMGoalId] = useState(state.goals[0]?.id ?? '');
  const [mTitle, setMTitle] = useState('');
  const [mDate, setMDate] = useState('2027-04-15');
  const [mDeliverable, setMDeliverable] = useState('');
  const [mError, setMError] = useState('');

  const handleCreateGoal = (e: React.FormEvent) => {
    e.preventDefault();
    setGError('');
    if (!gTitle.trim()) {
      setGError('Judul goal wajib diisi.');
      return;
    }
    addGoal({
      title: gTitle.trim(),
      horizon: gHorizon.trim() || '2027–2028',
      priority: gPriority,
      description: gDesc.trim() || 'Sasaran strategis studi S2/S3.',
      ownerNote: '',
    });
    setGTitle('');
    setGDesc('');
    setGoalModal(false);
  };

  const handleCreateMilestone = (e: React.FormEvent) => {
    e.preventDefault();
    setMError('');
    const targetGoalId = mGoalId || state.goals[0]?.id;
    if (!targetGoalId || !mTitle.trim() || !mDate) {
      setMError('Goal induk, judul milestone, dan target tanggal wajib diisi.');
      return;
    }
    addMilestone({
      goalId: targetGoalId,
      title: mTitle.trim(),
      targetDate: mDate,
      progress: 0,
      status: 'Belum Mulai',
      deliverable: mDeliverable.trim() || 'Deliverable terukur',
    });
    setMTitle('');
    setMDeliverable('');
    setMsModal(false);
  };

  if (!hydrated) return <LoadingSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Goals & Milestone"
        description="Struktur target jangka panjang dari visi beasiswa penuh hingga milestone terukur yang terhubung ke papan Kanban dan Gantt."
        actions={
          isOwner ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setMGoalId(state.goals[0]?.id ?? '');
                  setMsModal(true);
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Milestone</span>
              </button>
              <button
                type="button"
                onClick={() => setGoalModal(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Goal</span>
              </button>
            </div>
          ) : null
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Goals & Milestone" />}

      <div className="space-y-5">
        {state.goals.map((goal) => {
          const milestones = state.milestones.filter((m) => m.goalId === goal.id);
          const avgProgress =
            milestones.length === 0
              ? 0
              : Math.round(milestones.reduce((acc, m) => acc + m.progress, 0) / milestones.length);

          return (
            <section
              key={goal.id}
              className="rounded-xl border border-slate-200 bg-white p-5 space-y-5"
            >
              <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Target className="w-3.5 h-3.5 text-indigo-600" />
                    <span className="font-semibold text-indigo-700">Prioritas {goal.priority}</span>
                    <span aria-hidden="true">·</span>
                    <span>{goal.horizon}</span>
                  </div>
                  <h2 className="text-lg font-bold text-slate-900">{goal.title}</h2>
                  <p className="text-sm text-slate-600 max-w-3xl">{goal.description}</p>
                </div>

                <div className="shrink-0 text-right">
                  <div className="text-2xl font-bold font-mono tabular-nums text-indigo-700">
                    {avgProgress}%
                  </div>
                  <div className="text-xs text-slate-500">Rata-rata {milestones.length} milestone</div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {milestones.map((ms) => {
                  const linkedTasks = state.tasks.filter((t) => t.milestoneId === ms.id);
                  const doneTasks = linkedTasks.filter((t) => t.column === 'Done').length;
                  const statusColor: Record<Milestone['status'], string> = {
                    Selesai: 'bg-emerald-50 text-emerald-700 border-emerald-200',
                    Berjalan: 'bg-blue-50 text-blue-700 border-blue-200',
                    Berisiko: 'bg-amber-50 text-amber-800 border-amber-200',
                    'Belum Mulai': 'bg-slate-100 text-slate-600 border-slate-200',
                  };
                  return (
                    <div
                      key={ms.id}
                      className="rounded-xl border border-slate-200/80 bg-slate-50/50 p-4 space-y-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-bold text-slate-900">{ms.title}</h3>
                          <p className="text-xs text-slate-500 mt-0.5">{ms.deliverable}</p>
                        </div>
                        <span
                          className={`px-2 py-0.5 rounded-md text-[11px] font-semibold border whitespace-nowrap ${statusColor[ms.status]}`}
                        >
                          {ms.status}
                        </span>
                      </div>

                      {isOwner ? (
                        <ThemedSlider
                          label="Progres Milestone"
                          value={ms.progress}
                          min={0}
                          max={100}
                          step={5}
                          unit="%"
                          onChange={(val) => updateMilestoneProgress(ms.id, val)}
                        />
                      ) : (
                        <div className="space-y-1">
                          <div className="flex justify-between text-xs">
                            <span className="text-slate-500">Progres</span>
                            <span className="font-mono font-semibold tabular-nums text-indigo-700">
                              {ms.progress}%
                            </span>
                          </div>
                          <div className="h-2 rounded-full bg-slate-200 overflow-hidden">
                            <div
                              className="h-full bg-indigo-600 rounded-full"
                              style={{ width: `${ms.progress}%` }}
                            />
                          </div>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-slate-500 pt-1">
                        <span>
                          Target:{' '}
                          <strong className="font-mono tabular-nums text-slate-700">
                            {formatDateWIB(ms.targetDate)}
                          </strong>
                        </span>
                        <span className="font-mono tabular-nums">
                          Tugas: {doneTasks}/{linkedTasks.length} selesai
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Modal Tambah Goal */}
      <Modal
        open={goalModal}
        onClose={() => setGoalModal(false)}
        title="Tambah Goal Strategis"
      >
        <form onSubmit={handleCreateGoal} className="space-y-4">
          <ThemedInput
            label="Judul Goal"
            required
            value={gTitle}
            onChange={(e) => setGTitle(e.target.value)}
            placeholder="Contoh: Diterima S2 AI Eropa dengan LPDP"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ThemedInput
              label="Rentang Waktu"
              value={gHorizon}
              onChange={(e) => setGHorizon(e.target.value)}
            />
            <ThemedSelect
              label="Prioritas"
              value={gPriority}
              onChange={(v) => setGPriority(v as Goal['priority'])}
              options={[
                { value: 'P1', label: 'P1 — Kritis' },
                { value: 'P2', label: 'P2 — Penting' },
                { value: 'P3', label: 'P3 — Pendukung' },
              ]}
            />
          </div>
          <ThemedTextarea
            label="Deskripsi"
            value={gDesc}
            onChange={(e) => setGDesc(e.target.value)}
          />
          {gError && <p className="text-xs font-medium text-rose-600">{gError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setGoalModal(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Simpan Goal
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Tambah Milestone */}
      <Modal
        open={msModal}
        onClose={() => setMsModal(false)}
        title="Tambah Milestone Baru"
      >
        <form onSubmit={handleCreateMilestone} className="space-y-4">
          <ThemedSelect
            label="Goal Induk"
            required
            value={mGoalId}
            onChange={setMGoalId}
            options={state.goals.map((g) => ({ value: g.id, label: g.title }))}
          />
          <ThemedInput
            label="Judul Milestone"
            required
            value={mTitle}
            onChange={(e) => setMTitle(e.target.value)}
            placeholder="Contoh: Submit Aplikasi DTU Spring 2028"
          />
          <ThemedDatePicker
            label="Tanggal Target (WIB)"
            required
            value={mDate}
            onChange={setMDate}
          />
          <ThemedInput
            label="Deliverable Utama"
            value={mDeliverable}
            onChange={(e) => setMDeliverable(e.target.value)}
            placeholder="Contoh: Bukti submit portal & email konfirmasi"
          />
          {mError && <p className="text-xs font-medium text-rose-600">{mError}</p>}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setMsModal(false)}
              className="rounded-lg border border-slate-200 px-4 py-2 text-xs font-semibold text-slate-700"
            >
              Batal
            </button>
            <button
              type="submit"
              className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              Simpan Milestone
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
