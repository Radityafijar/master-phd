"use client";

import { useMemo, useState } from "react";
import type { Priority } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { DependencyLine } from "@/components/timeline/dependency-line";
import { TaskBar } from "@/components/timeline/task-bar";
import {
  addUtcDays,
  barMetrics,
  dayOffsetPct,
  ganttRange,
  taskSpan,
  utcDay,
} from "@/lib/gantt";

export type GanttTask = {
  id: string;
  title: string;
  priority: Priority;
  startDate: string | null;
  dueDate: string | null;
  dependsOnIds: string[];
};

const ROW_HEIGHT = 36;
const LABEL_WIDTH = 180;

function axisTicks(start: Date, days: number): Date[] {
  const step = days > 100 ? 14 : days > 40 ? 7 : 2;
  const ticks: Date[] = [];
  for (let day = 0; day <= days; day += step) {
    ticks.push(addUtcDays(start, day));
  }
  return ticks;
}

export function GanttChart({
  tasks,
  unscheduled,
  todayIso,
}: {
  tasks: GanttTask[];
  unscheduled: Array<{ id: string; title: string }>;
  todayIso: string;
}) {
  const [months, setMonths] = useState(3);
  const today = utcDay(todayIso);
  const range = useMemo(() => ganttRange(today, months), [today, months]);
  const ticks = axisTicks(range.start, range.days);
  const todayPct = dayOffsetPct(today, range);

  const rows = tasks
    .map((task) => {
      const span = taskSpan(task.startDate, task.dueDate);
      const metrics = span ? barMetrics(span, range) : null;
      return { task, span, metrics };
    })
    .filter((row) => row.metrics);

  const rowIndex = new Map(rows.map((row, index) => [row.task.id, index]));

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <Button
          variant="secondary"
          onClick={() => setMonths(1)}
          disabled={months === 1}
        >
          Zoom In
        </Button>
        <Button
          variant="secondary"
          onClick={() => setMonths(6)}
          disabled={months === 6}
        >
          Zoom Out
        </Button>
        <p className="text-sm text-slate-600" data-testid="gantt-range">
          {months} bulan ke depan
        </p>
      </div>
      <div
        className="overflow-x-auto rounded-xl border border-slate-200 bg-white"
        data-testid="gantt-scroll"
      >
        <div className="relative min-w-[720px]">
          <div className="flex border-b border-slate-200 bg-slate-50 text-xs text-slate-600">
            <div className="shrink-0 px-3 py-2" style={{ width: LABEL_WIDTH }}>
              Tugas
            </div>
            <div className="relative h-8 flex-1">
              {ticks.map((tick) => (
                <span
                  key={tick.toISOString()}
                  className="absolute top-2 -translate-x-1/2 font-mono"
                  style={{ left: `${dayOffsetPct(tick, range)}%` }}
                >
                  {tick.toISOString().slice(5, 10)}
                </span>
              ))}
            </div>
          </div>
          <div className="relative">
            {todayPct >= 0 && todayPct <= 100 ? (
              <div
                className="pointer-events-none absolute top-0 bottom-0 z-10 w-px bg-rose-500"
                style={{ left: `calc(${LABEL_WIDTH}px + (100% - ${LABEL_WIDTH}px) * ${todayPct / 100})` }}
                data-testid="today-marker"
                title="Hari ini"
              />
            ) : null}
            <svg
              className="pointer-events-none absolute inset-0 z-20"
              width="100%"
              height={Math.max(rows.length, 1) * ROW_HEIGHT}
            >
              <defs>
                <marker
                  id="gantt-arrow"
                  markerWidth="8"
                  markerHeight="8"
                  refX="6"
                  refY="3"
                  orient="auto"
                >
                  <path d="M0,0 L6,3 L0,6 Z" fill="#4f46e5" />
                </marker>
              </defs>
              {rows.flatMap((row, index) =>
                row.task.dependsOnIds.flatMap((dependsOnId) => {
                  const fromIndex = rowIndex.get(dependsOnId);
                  const from = fromIndex === undefined ? null : rows[fromIndex];
                  if (!from?.metrics || !row.metrics) {
                    return [];
                  }
                  const x1 = LABEL_WIDTH + ((from.metrics.leftPct + from.metrics.widthPct) / 100) * (720 - LABEL_WIDTH);
                  const x2 = LABEL_WIDTH + (row.metrics.leftPct / 100) * (720 - LABEL_WIDTH);
                  const y1 = fromIndex! * ROW_HEIGHT + ROW_HEIGHT / 2;
                  const y2 = index * ROW_HEIGHT + ROW_HEIGHT / 2;
                  return [
                    <DependencyLine
                      key={`${dependsOnId}-${row.task.id}`}
                      x1={x1}
                      y1={y1}
                      x2={x2}
                      y2={y2}
                    />,
                  ];
                }),
              )}
            </svg>
            {rows.length === 0 ? (
              <p className="px-3 py-6 text-sm text-slate-600">
                Tidak ada tugas bertanggal di rentang ini.
              </p>
            ) : (
              rows.map((row) => (
                <div
                  key={row.task.id}
                  className="flex border-b border-slate-100"
                  style={{ height: ROW_HEIGHT }}
                >
                  <div
                    className="shrink-0 truncate px-3 py-2 text-sm"
                    style={{ width: LABEL_WIDTH }}
                  >
                    {row.task.title}
                  </div>
                  <div className="relative flex-1">
                    {row.metrics ? (
                      <TaskBar
                        id={row.task.id}
                        title={row.task.title}
                        priority={row.task.priority}
                        leftPct={row.metrics.leftPct}
                        widthPct={row.metrics.widthPct}
                      />
                    ) : null}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <h2 className="font-semibold">Unscheduled</h2>
        {unscheduled.length === 0 ? (
          <p className="mt-2 text-sm text-slate-600">Tidak ada tugas tanpa tanggal.</p>
        ) : (
          <ul className="mt-2 space-y-1 text-sm">
            {unscheduled.map((task) => (
              <li key={task.id}>
                <a href={`/tasks/${task.id}`} className="text-indigo-700 hover:underline">
                  {task.title}
                </a>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
