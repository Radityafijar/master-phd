'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { Flag, Kanban, Link2 } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateWIB } from '@/lib/domain';
import { LoadingSkeleton, PageHeader } from '@/components/ui/CommonUI';
import { ThemedSelect } from '@/components/ui/FormControls';

const TIMELINE_START = new Date('2026-12-15T00:00:00Z').getTime();
const TIMELINE_END = new Date('2027-06-30T00:00:00Z').getTime();
const TOTAL_SPAN = TIMELINE_END - TIMELINE_START;

const MONTH_MARKERS = [
  { label: 'Jan 27', date: '2027-01-01' },
  { label: 'Feb 27', date: '2027-02-01' },
  { label: 'Mar 27', date: '2027-03-01' },
  { label: 'Apr 27', date: '2027-04-01' },
  { label: 'Mei 27', date: '2027-05-01' },
  { label: 'Jun 27', date: '2027-06-01' },
];

function dateToPct(dateStr: string): number {
  const ts = new Date(`${dateStr.slice(0, 10)}T00:00:00Z`).getTime();
  const pct = ((ts - TIMELINE_START) / TOTAL_SPAN) * 100;
  return Math.max(0, Math.min(100, pct));
}

export default function TimelineGanttPage() {
  const { state, hydrated, isOwner } = useApp();
  const [milestoneFilter, setMilestoneFilter] = useState('ALL');

  const tasks = useMemo(() => {
    return [...state.tasks]
      .filter((t) => (milestoneFilter === 'ALL' ? true : t.milestoneId === milestoneFilter))
      .sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [state.tasks, milestoneFilter]);

  const keyDeadlines = useMemo(
    () =>
      state.deadlines.filter((d) => {
        const ts = new Date(`${d.date}T00:00:00Z`).getTime();
        return ts >= TIMELINE_START && ts <= TIMELINE_END;
      }),
    [state.deadlines],
  );

  if (!hydrated) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Timeline / Gantt Tugas"
        description="Visualisasi jadwal eksekusi (startDate–dueDate), dependensi antar tugas, milestone, dan garis batas deadline resmi."
        actions={
          <div className="flex items-center gap-2">
            <ThemedSelect
              ariaLabel="Filter Milestone Gantt"
              value={milestoneFilter}
              onChange={setMilestoneFilter}
              className="w-56"
              options={[
                { value: 'ALL', label: 'Semua Milestone' },
                ...state.milestones.map((m) => ({ value: m.id, label: m.title })),
              ]}
            />
            {isOwner && (
              <Link
                href="/tasks/board"
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 whitespace-nowrap"
              >
                <Kanban className="w-3.5 h-3.5" />
                <span>Papan Kanban</span>
              </Link>
            )}
          </div>
        }
      />

      {/* Legend */}
      <div className="flex items-center gap-5 flex-wrap text-xs text-slate-600">
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-5 rounded bg-indigo-600 inline-block" />
          <span>Aktif / To Do</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-5 rounded bg-emerald-600 inline-block" />
          <span>Done</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-2.5 w-5 rounded bg-rose-500 inline-block" />
          <span>Blocked</span>
        </span>
        <span className="inline-flex items-center gap-2">
          <span className="h-4 w-0.5 bg-amber-500 inline-block" />
          <span>Garis Deadline Utama</span>
        </span>
      </div>

      {/* Gantt Chart Container */}
      <section className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
        <div className="min-w-[960px]">
          {/* Header Row */}
          <div className="grid grid-cols-12 border-b border-slate-200 bg-slate-50 text-xs font-semibold text-slate-600">
            <div className="col-span-4 py-3 px-4 border-r border-slate-200">
              Tugas &amp; Dependensi
            </div>
            <div className="col-span-8 relative h-10">
              {MONTH_MARKERS.map((m) => (
                <div
                  key={m.label}
                  className="absolute top-0 bottom-0 border-l border-slate-200 pl-2 flex items-center text-[11px] font-mono text-slate-500"
                  style={{ left: `${dateToPct(m.date)}%` }}
                >
                  {m.label}
                </div>
              ))}
            </div>
          </div>

          {/* Deadline Markers Banner Row */}
          <div className="grid grid-cols-12 border-b border-slate-200 bg-amber-50/40 text-[11px]">
            <div className="col-span-4 py-2 px-4 border-r border-slate-200 font-semibold text-amber-900 flex items-center gap-1.5">
              <Flag className="w-3.5 h-3.5 text-amber-600" />
              <span>Garis Deadline Kritis (Jan – Jun 2027)</span>
            </div>
            <div className="col-span-8 relative h-9">
              {keyDeadlines.map((dl) => (
                <div
                  key={dl.id}
                  title={`${dl.title} (${formatDateWIB(dl.date)})`}
                  className="absolute top-1.5 -translate-x-1/2 px-1.5 py-0.5 rounded bg-amber-100 border border-amber-300 text-amber-900 font-semibold whitespace-nowrap text-[10px]"
                  style={{ left: `${dateToPct(dl.date)}%` }}
                >
                  {dl.relatedKey} · {dl.date.slice(5)}
                </div>
              ))}
            </div>
          </div>

          {/* Task Rows */}
          <div className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const leftPct = dateToPct(task.startDate);
              const rightPct = dateToPct(task.dueDate);
              const widthPct = Math.max(3, rightPct - leftPct);
              const barColor =
                task.column === 'Done'
                  ? 'bg-emerald-600'
                  : task.column === 'Blocked'
                    ? 'bg-rose-500'
                    : task.column === 'Review'
                      ? 'bg-amber-500'
                      : 'bg-indigo-600';

              const depTitles = task.dependsOnIds
                .map((id) => state.tasks.find((x) => x.id === id)?.title)
                .filter(Boolean);

              return (
                <div key={task.id} className="grid grid-cols-12 items-center hover:bg-slate-50/70">
                  <div className="col-span-4 py-3 px-4 border-r border-slate-100 min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">
                      {task.title}
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2 flex-wrap">
                      <span className="font-mono tabular-nums">
                        {formatDateWIB(task.startDate)} → {formatDateWIB(task.dueDate)}
                      </span>
                      <span>·</span>
                      <span>{task.column}</span>
                    </div>
                    {depTitles.length > 0 && (
                      <div className="text-[11px] text-indigo-700 mt-1 flex items-center gap-1 truncate">
                        <Link2 className="w-3 h-3 shrink-0" />
                        <span className="truncate">Bergantung: {depTitles.join(', ')}</span>
                      </div>
                    )}
                  </div>

                  <div className="col-span-8 relative h-14">
                    {/* Month Gridlines */}
                    {MONTH_MARKERS.map((m) => (
                      <div
                        key={m.label}
                        className="absolute inset-y-0 border-l border-slate-100"
                        style={{ left: `${dateToPct(m.date)}%` }}
                      />
                    ))}
                    {/* Deadline Vertical Lines */}
                    {keyDeadlines.map((dl) => (
                      <div
                        key={dl.id}
                        className="absolute inset-y-0 border-l border-dashed border-amber-400/70"
                        style={{ left: `${dateToPct(dl.date)}%` }}
                      />
                    ))}

                    {/* Task Bar */}
                    <div
                      title={`${task.title} (${formatDateWIB(task.startDate)} – ${formatDateWIB(task.dueDate)})`}
                      className={`absolute top-1/2 -translate-y-1/2 h-6 rounded-md ${barColor} text-white text-[10px] font-semibold px-2 flex items-center truncate shadow-2xs`}
                      style={{ left: `${leftPct}%`, width: `${widthPct}%` }}
                    >
                      <span className="truncate">{task.priority} · {task.column}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Milestone Strip */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-3">
        <h2 className="text-sm font-bold text-slate-900">Milestone Utama pada Timeline</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
          {state.milestones.map((ms) => (
            <div key={ms.id} className="rounded-lg border border-slate-200 bg-slate-50/70 p-3 space-y-1.5">
              <div className="text-[11px] font-mono font-semibold text-indigo-700 tabular-nums">
                {formatDateWIB(ms.targetDate)}
              </div>
              <div className="text-xs font-bold text-slate-900 leading-snug">{ms.title}</div>
              <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden">
                <div className="h-full bg-indigo-600" style={{ width: `${ms.progress}%` }} />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
