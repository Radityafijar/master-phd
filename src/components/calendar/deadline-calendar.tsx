"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ConfidenceBadge } from "@/components/deadlines/confidence-badge";
import { formatDateWib } from "@/lib/dates";
import type { Confidence } from "@prisma/client";

const MONTHS_ID = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
];
const WEEKDAYS_ID = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

type CalendarDeadline = {
  id: string;
  date: string;
  title: string;
  confidence: Confidence;
  program: { id: string; name: string } | null;
  scholarship: { id: string; name: string } | null;
};

export function DeadlineCalendar({ deadlines }: { deadlines: CalendarDeadline[] }) {
  const initial = deadlines[0] ? new Date(deadlines[0].date) : new Date();
  const [year, setYear] = useState(initial.getUTCFullYear());
  const [month, setMonth] = useState(initial.getUTCMonth());

  const deadlinesByDay = useMemo(() => {
    const map = new Map<string, CalendarDeadline[]>();
    for (const deadline of deadlines) {
      const key = deadline.date.slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), deadline]);
    }
    return map;
  }, [deadlines]);

  const firstDay = new Date(Date.UTC(year, month, 1));
  const startOffset = (firstDay.getUTCDay() + 6) % 7;
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const cells: Array<number | null> = [
    ...Array.from({ length: startOffset }, () => null),
    ...Array.from({ length: daysInMonth }, (_, index) => index + 1),
  ];

  function shiftMonth(delta: number) {
    const next = new Date(Date.UTC(year, month + delta, 1));
    setYear(next.getUTCFullYear());
    setMonth(next.getUTCMonth());
  }

  const monthDeadlines = deadlines.filter((deadline) => {
    const date = new Date(deadline.date);
    return date.getUTCFullYear() === year && date.getUTCMonth() === month;
  });

  return (
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <section className="rounded-xl border border-slate-200 bg-white p-4">
        <div className="mb-4 flex items-center justify-between">
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-slate-100"
            aria-label="Bulan sebelumnya"
            onClick={() => shiftMonth(-1)}
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <h2 className="text-sm font-semibold text-slate-900">
            {MONTHS_ID[month]} {year}
          </h2>
          <button
            type="button"
            className="rounded-lg p-2 hover:bg-slate-100"
            aria-label="Bulan berikutnya"
            onClick={() => shiftMonth(1)}
          >
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
        <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-slate-400">
          {WEEKDAYS_ID.map((day) => (
            <div key={day}>{day}</div>
          ))}
        </div>
        <div className="mt-1 grid grid-cols-7 gap-1">
          {cells.map((day, index) => {
            if (!day) {
              return <div key={`empty-${index}`} className="min-h-16 rounded-lg" />;
            }
            const key = `${year}-${String(month + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const items = deadlinesByDay.get(key) ?? [];
            return (
              <div
                key={key}
                className="min-h-16 rounded-lg border border-slate-100 bg-slate-50 p-1 text-left"
              >
                <div className="font-mono text-[11px] tabular-nums text-slate-600">{day}</div>
                {items.slice(0, 2).map((item) => (
                  <div
                    key={item.id}
                    className="mt-0.5 truncate rounded bg-indigo-50 px-1 text-[10px] text-indigo-700"
                  >
                    {item.title}
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        {monthDeadlines.length === 0 ? (
          <p className="rounded-xl border border-dashed border-slate-300 bg-white p-6 text-sm text-slate-600">
            Tidak ada deadline di bulan ini.
          </p>
        ) : (
          monthDeadlines.map((deadline) => (
            <article
              key={deadline.id}
              className="rounded-xl border border-slate-200 bg-white p-4"
            >
              <p className="font-mono text-xs tabular-nums text-slate-500">
                {formatDateWib(deadline.date)}
              </p>
              <h3 className="mt-1 text-sm font-semibold text-slate-900">{deadline.title}</h3>
              {deadline.program ? (
                <Link
                  href={`/programs/${deadline.program.id}`}
                  className="text-xs text-indigo-700 hover:underline"
                >
                  {deadline.program.name}
                </Link>
              ) : null}
              <div className="mt-2">
                <ConfidenceBadge confidence={deadline.confidence} />
              </div>
            </article>
          ))
        )}
      </section>
    </div>
  );
}
