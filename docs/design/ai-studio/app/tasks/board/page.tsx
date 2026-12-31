'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Calendar, GanttChartSquare, GripVertical, Plus, Trash2 } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateWIB } from '@/lib/domain';
import { EmptyState, LoadingSkeleton, Modal, PageHeader, ViewerReadOnlyNotice } from '@/components/ui/CommonUI';
import {
  ThemedDatePicker,
  ThemedInput,
  ThemedSelect,
  ThemedTextarea,
} from '@/components/ui/FormControls';
import type { KanbanColumn, TaskItem } from '@/lib/types';

const COLUMNS: KanbanColumn[] = [
  'Backlog',
  'To Do',
  'In Progress',
  'Blocked',
  'Review',
  'Done',
];

const COLUMN_TONES: Record<KanbanColumn, string> = {
  Backlog: 'bg-slate-100 text-slate-700',
  'To Do': 'bg-blue-50 text-blue-700',
  'In Progress': 'bg-indigo-50 text-indigo-700',
  Blocked: 'bg-rose-50 text-rose-700',
  Review: 'bg-amber-50 text-amber-800',
  Done: 'bg-emerald-50 text-emerald-700',
};

export default function TaskBoardPage() {
  const { state, hydrated, isOwner, addTask, moveTaskColumn, deleteTask } = useApp();

  const [search, setSearch] = useState('');
  const [milestoneFilter, setMilestoneFilter] = useState('ALL');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragOverCol, setDragOverCol] = useState<KanbanColumn | null>(null);
  const [modalOpen, setModalOpen] = useState(false);

  // Add Task Form State
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [column, setColumn] = useState<KanbanColumn>('To Do');
  const [priority, setPriority] = useState<TaskItem['priority']>('P1');
  const [startDate, setStartDate] = useState('2027-01-10');
  const [dueDate, setDueDate] = useState('2027-01-25');
  const [milestoneId, setMilestoneId] = useState('');
  const [prepModuleId, setPrepModuleId] = useState('');
  const [tagsText, setTagsText] = useState('IELTS, Prioritas');
  const [formError, setFormError] = useState('');

  const filteredTasks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.tasks.filter((t) => {
      if (milestoneFilter !== 'ALL' && t.milestoneId !== milestoneFilter) return false;
      if (moduleFilter !== 'ALL' && t.prepModuleId !== moduleFilter) return false;
      if (q && !`${t.title} ${t.description} ${t.tags.join(' ')}`.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [state.tasks, search, milestoneFilter, moduleFilter]);

  const handleCreateTask = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    if (!title.trim()) {
      setFormError('Judul tugas wajib diisi.');
      return;
    }
    if (!startDate || !dueDate) {
      setFormError('Tanggal mulai dan batas waktu wajib dipilih.');
      return;
    }
    addTask({
      title: title.trim(),
      description: description.trim() || 'Tugas manajemen aplikasi studi.',
      column,
      priority,
      startDate,
      dueDate,
      milestoneId: milestoneId || undefined,
      prepModuleId: prepModuleId || undefined,
      dependsOnIds: [],
      tags: tagsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .slice(0, 4),
      assignee: 'Raditya',
    });
    setTitle('');
    setDescription('');
    setModalOpen(false);
  };

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kanban Tugas"
        description="Seret dan lepas (drag-and-drop) kartu tugas antar kolom atau ubah kolom langsung. Seluruh tugas bertanggal tersinkron ke Timeline / Gantt."
        actions={
          <div className="flex items-center gap-2">
            <Link
              href="/tasks/timeline"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <GanttChartSquare className="w-3.5 h-3.5" />
              <span>Lihat Gantt</span>
            </Link>
            {isOwner && (
              <button
                type="button"
                onClick={() => setModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah Tugas</span>
              </button>
            )}
          </div>
        }
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Kanban Tugas" />}

      {/* Filter Bar */}
      <section className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-3 gap-3">
        <ThemedInput
          type="search"
          aria-label="Cari tugas Kanban"
          placeholder="Cari judul tugas atau tag..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
        />
        <ThemedSelect
          ariaLabel="Filter Milestone"
          value={milestoneFilter}
          onChange={setMilestoneFilter}
          options={[
            { value: 'ALL', label: 'Semua Milestone' },
            ...state.milestones.map((m) => ({ value: m.id, label: m.title })),
          ]}
        />
        <ThemedSelect
          ariaLabel="Filter Modul Persiapan"
          value={moduleFilter}
          onChange={setModuleFilter}
          options={[
            { value: 'ALL', label: 'Semua Modul Persiapan' },
            ...state.prepModules.map((p) => ({ value: p.id, label: p.title })),
          ]}
        />
      </section>

      {filteredTasks.length === 0 ? (
        <EmptyState
          title="Tidak ada tugas yang cocok"
          description="Reset filter pencarian, milestone, atau modul persiapan."
          actionLabel="Reset Filter"
          onAction={() => {
            setSearch('');
            setMilestoneFilter('ALL');
            setModuleFilter('ALL');
          }}
        />
      ) : (
        <div className="overflow-x-auto pb-4">
          <div className="grid grid-cols-6 gap-4 min-w-[1260px]">
            {COLUMNS.map((col) => {
              const colTasks = filteredTasks.filter((t) => t.column === col);
              const isDropTarget = dragOverCol === col;
              return (
                <div
                  key={col}
                  onDragOver={(e) => {
                    if (!isOwner) return;
                    e.preventDefault();
                    setDragOverCol(col);
                  }}
                  onDragLeave={() => setDragOverCol(null)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setDragOverCol(null);
                    if (!isOwner) return;
                    const droppedId = e.dataTransfer.getData('text/plain') || draggingId;
                    if (droppedId) moveTaskColumn(droppedId, col);
                    setDraggingId(null);
                  }}
                  className={`rounded-xl border p-3 flex flex-col gap-3 min-h-[460px] transition-colors ${
                    isDropTarget
                      ? 'border-indigo-400 bg-indigo-50/40'
                      : 'border-slate-200 bg-slate-100/60'
                  }`}
                >
                  <div className="flex items-center justify-between px-1">
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-bold ${COLUMN_TONES[col]}`}
                    >
                      {col}
                    </span>
                    <span className="text-xs font-mono font-semibold tabular-nums text-slate-500">
                      {colTasks.length}
                    </span>
                  </div>

                  <div className="space-y-2.5 flex-1">
                    {colTasks.map((task) => (
                      <article
                        key={task.id}
                        draggable={isOwner}
                        onDragStart={(e) => {
                          setDraggingId(task.id);
                          e.dataTransfer.setData('text/plain', task.id);
                        }}
                        onDragEnd={() => {
                          setDraggingId(null);
                          setDragOverCol(null);
                        }}
                        className={`rounded-xl border border-slate-200 bg-white p-3.5 space-y-2.5 shadow-2xs transition-all ${
                          isOwner ? 'cursor-grab active:cursor-grabbing hover:border-indigo-300' : ''
                        } ${draggingId === task.id ? 'opacity-50' : ''}`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-500">
                            {isOwner && <GripVertical className="w-3.5 h-3.5 text-slate-300" />}
                            <span
                              className={
                                task.priority === 'P1'
                                  ? 'text-rose-700'
                                  : task.priority === 'P2'
                                    ? 'text-indigo-700'
                                    : 'text-slate-500'
                              }
                            >
                              {task.priority}
                            </span>
                            {task.deadlineKey && (
                              <>
                                <span>·</span>
                                <span className="font-mono">{task.deadlineKey}</span>
                              </>
                            )}
                          </div>
                          {isOwner && (
                            <button
                              type="button"
                              onClick={() => deleteTask(task.id)}
                              aria-label={`Hapus tugas ${task.title}`}
                              className="text-slate-300 hover:text-rose-600 transition-colors"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>

                        <h3 className="text-[13px] font-bold text-slate-900 leading-snug">
                          {task.title}
                        </h3>
                        <p className="text-xs text-slate-500 line-clamp-2">{task.description}</p>

                        <div className="flex items-center justify-between text-[11px] text-slate-500 pt-1">
                          <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                            <Calendar className="w-3 h-3 text-slate-400" />
                            {formatDateWIB(task.dueDate)}
                          </span>
                          <span className="truncate max-w-[90px]">{task.tags.join(' · ')}</span>
                        </div>

                        {isOwner && (
                          <div className="pt-2 border-t border-slate-100">
                            <ThemedSelect
                              ariaLabel={`Pindah status tugas ${task.title}`}
                              value={task.column}
                              onChange={(val) => moveTaskColumn(task.id, val as KanbanColumn)}
                              options={COLUMNS.map((c) => ({ value: c, label: `Kolom: ${c}` }))}
                            />
                          </div>
                        )}
                      </article>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Modal Tambah Tugas */}
      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title="Tambah Tugas Baru"
        description="Tugas bertanggal otomatis muncul pada tampilan Kanban dan Gantt Timeline."
      >
        <form onSubmit={handleCreateTask} className="space-y-4">
          <ThemedInput
            label="Judul Tugas"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Contoh: Review SOP KAUST dengan mentor"
          />
          <ThemedTextarea
            label="Deskripsi"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Detail langkah kerja atau catatan penting..."
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ThemedSelect
              label="Kolom Awal"
              value={column}
              onChange={(v) => setColumn(v as KanbanColumn)}
              options={COLUMNS.map((c) => ({ value: c, label: c }))}
            />
            <ThemedSelect
              label="Prioritas"
              value={priority}
              onChange={(v) => setPriority(v as TaskItem['priority'])}
              options={[
                { value: 'P1', label: 'P1 — Kritis' },
                { value: 'P2', label: 'P2 — Menengah' },
                { value: 'P3', label: 'P3 — Rendah' },
              ]}
            />
            <ThemedDatePicker
              label="Tanggal Mulai (WIB)"
              required
              value={startDate}
              onChange={setStartDate}
            />
            <ThemedDatePicker
              label="Batas Waktu (WIB)"
              required
              value={dueDate}
              onChange={setDueDate}
            />
            <ThemedSelect
              label="Tautkan ke Milestone"
              value={milestoneId}
              onChange={setMilestoneId}
              options={[
                { value: '', label: 'Tanpa Milestone' },
                ...state.milestones.map((m) => ({ value: m.id, label: m.title })),
              ]}
            />
            <ThemedSelect
              label="Tautkan ke Modul Persiapan"
              value={prepModuleId}
              onChange={setPrepModuleId}
              options={[
                { value: '', label: 'Tanpa Modul' },
                ...state.prepModules.map((p) => ({ value: p.id, label: p.title })),
              ]}
            />
          </div>
          <ThemedInput
            label="Tag (pisahkan dengan koma)"
            value={tagsText}
            onChange={(e) => setTagsText(e.target.value)}
            placeholder="KAUST, SOP, Dokumen"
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
              Simpan Tugas
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
