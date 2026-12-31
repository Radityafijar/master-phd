'use client';

import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { daysUntilDate, formatDateWIB } from '@/lib/domain';
import {
  ConfidenceBadge,
  EmptyState,
  EstimateBadge,
  ExternalLinkSafe,
  LoadingSkeleton,
  PageHeader,
} from '@/components/ui/CommonUI';
import { ThemedSelect } from '@/components/ui/FormControls';

const MONTHS_ID = [
  'Januari',
  'Februari',
  'Maret',
  'April',
  'Mei',
  'Juni',
  'Juli',
  'Agustus',
  'September',
  'Oktober',
  'November',
  'Desember',
];
const WEEKDAYS_ID = ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'];

export default function CalendarPage() {
  const { state, hydrated } = useApp();
  const [year, setYear] = useState(2027);
  const [month, setMonth] = useState(2); // March 2027 (KAUST R3)
  const [category, setCategory] = useState('ALL');

  const filteredDeadlines = useMemo(() => {
    return [...state.deadlines]
      .filter((d) => (category === 'ALL' ? true : d.category === category))
      .sort((a, b) => a.date.localeCompare(b.date));
  }, [state.deadlines, category]);

  const deadlinesByDay = useMemo(() => {
    const map = new Map<string, typeof filteredDeadlines>();
    for (const d of filteredDeadlines) {
      const key = d.date.slice(0, 10);
      map.set(key, [...(map.get(key) ?? []), d]);
    }
    return map;
  }, [filteredDeadlines]);

  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: (number | null)[] = [
    ...Array(startOffset).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ];

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear((y) => y - 1);
    } else {
      setMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear((y) => y + 1);
    } else {
      setMonth((m) => m + 1);
    }
  };

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Kalender Deadline & Agenda (WIB)"
        description="Seluruh tenggat program, beasiswa prasyarat, dan target tes ditampilkan dalam zona waktu Asia/Jakarta dengan penanda estimasi."
        actions={
          <div className="flex items-center gap-2">
            <ThemedSelect
              ariaLabel="Filter Kategori Kalender"
              value={category}
              onChange={setCategory}
              className="w-44"
              options={[
                { value: 'ALL', label: 'Semua Kategori' },
                { value: 'Program', label: 'Program Studi' },
                { value: 'Beasiswa', label: 'Beasiswa' },
                { value: 'Tes', label: 'Jadwal Tes' },
                { value: 'Dokumen', label: 'Dokumen' },
              ]}
            />
          </div>
        }
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Monthly Calendar Grid */}
        <section className="xl:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={prevMonth}
                aria-label="Bulan sebelumnya"
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <h2 className="text-base font-bold text-slate-900 min-w-[160px] text-center">
                {MONTHS_ID[month]} <span className="font-mono tabular-nums">{year}</span>
              </h2>
              <button
                type="button"
                onClick={nextMonth}
                aria-label="Bulan berikutnya"
                className="p-2 rounded-lg border border-slate-200 text-slate-600 hover:bg-slate-50"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 flex-wrap text-xs">
              {[
                { label: 'Feb 2027', y: 2027, m: 1 },
                { label: 'Mar 2027', y: 2027, m: 2 },
                { label: 'Apr 2027', y: 2027, m: 3 },
                { label: 'Des 2027', y: 2027, m: 11 },
                { label: 'Jan 2028', y: 2028, m: 0 },
              ].map((jump) => (
                <button
                  key={jump.label}
                  type="button"
                  onClick={() => {
                    setYear(jump.y);
                    setMonth(jump.m);
                  }}
                  className={`px-2.5 py-1 rounded-md font-medium transition-colors ${
                    year === jump.y && month === jump.m
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {jump.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-7 gap-1.5">
            {WEEKDAYS_ID.map((w) => (
              <div
                key={w}
                className="text-center text-xs font-semibold text-slate-400 py-1.5"
              >
                {w}
              </div>
            ))}

            {cells.map((day, idx) => {
              if (day === null) {
                return <div key={`empty-${idx}`} className="min-h-[78px] rounded-lg bg-slate-50/50" />;
              }
              const iso = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const items = deadlinesByDay.get(iso) ?? [];
              return (
                <div
                  key={iso}
                  className={`min-h-[78px] rounded-lg border p-1.5 flex flex-col gap-1 ${
                    items.length > 0
                      ? 'border-indigo-200 bg-indigo-50/30'
                      : 'border-slate-100 bg-white'
                  }`}
                >
                  <span className="text-[11px] font-mono font-semibold tabular-nums text-slate-600">
                    {day}
                  </span>
                  {items.map((item) => (
                    <div
                      key={item.id}
                      title={`${item.title} (${formatDateWIB(item.date)})`}
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold leading-tight truncate ${
                        item.isEstimated
                          ? 'bg-amber-100 text-amber-900'
                          : 'bg-indigo-600 text-white'
                      }`}
                    >
                      {item.title}
                    </div>
                  ))}
                </div>
              );
            })}
          </div>
        </section>

        {/* Chronological Agenda List */}
        <section className="xl:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900">Agenda Lengkap (Terurut)</h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {filteredDeadlines.length} jadwal
            </span>
          </div>

          {filteredDeadlines.length === 0 ? (
            <EmptyState
              title="Belum ada agenda di kategori ini"
              description="Reset filter kategori untuk melihat semua deadline."
              actionLabel="Tampilkan Semua"
              onAction={() => setCategory('ALL')}
            />
          ) : (
            <div className="divide-y divide-slate-100 max-h-[600px] overflow-y-auto pr-1">
              {filteredDeadlines.map((dl) => {
                const days = daysUntilDate(dl.date);
                return (
                  <div key={dl.id} className="py-3 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="font-semibold text-sm text-slate-900">{dl.title}</div>
                      <span className="font-mono text-xs font-semibold tabular-nums text-indigo-700 shrink-0">
                        {days >= 0 ? `H-${days}` : 'Lewat'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 flex-wrap text-xs">
                      <span className="font-mono font-medium tabular-nums text-slate-700">
                        {formatDateWIB(dl.date)} WIB
                      </span>
                      <span className="text-slate-300">·</span>
                      <span className="text-slate-600">{dl.category}</span>
                      {dl.isEstimated && <EstimateBadge label="Estimasi Siklus Lalu" />}
                    </div>
                    {dl.basis && <p className="text-xs text-slate-500">{dl.basis}</p>}
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <ConfidenceBadge confidence={dl.confidence} />
                      <ExternalLinkSafe url={dl.sourceUrl} label={`Verif ${formatDateWIB(dl.verifiedAt)}`} />
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
