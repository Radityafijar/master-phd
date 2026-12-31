'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { AlertCircle, ArrowLeft, Clock, Plus, TrendingUp } from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateWIB } from '@/lib/domain';
import {
  EmptyState,
  LoadingSkeleton,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import {
  ThemedCheckbox,
  ThemedDatePicker,
  ThemedInput,
  ThemedTextarea,
} from '@/components/ui/FormControls';

const LINE_COLORS = ['#4f46e5', '#0ea5e9', '#10b981', '#f59e0b', '#e11d48'];

export default function PrepModuleDetailPage() {
  const params = useParams<{ moduleId: string }>();
  const router = useRouter();
  const {
    state,
    hydrated,
    isOwner,
    togglePrepChecklist,
    addPrepChecklistItem,
    addStudySession,
    addMockTest,
  } = useApp();

  const mod = useMemo(
    () =>
      state.prepModules.find(
        (m) => m.slug === params.moduleId || m.id === params.moduleId,
      ),
    [state.prepModules, params.moduleId],
  );

  // Checklist add state
  const [newCheckLabel, setNewCheckLabel] = useState('');
  const [newCheckWeek, setNewCheckWeek] = useState('Minggu 8');

  // Study Session form state
  const [sessDate, setSessDate] = useState('2027-01-05');
  const [sessMinutes, setSessMinutes] = useState('90');
  const [sessFocus, setSessFocus] = useState('');
  const [sessNotes, setSessNotes] = useState('');

  // Mock Test form state
  const [testDate, setTestDate] = useState('2027-01-08');
  const [testLabel, setTestLabel] = useState('');
  const [testOverall, setTestOverall] = useState('7.0');
  const [sectionScores, setSectionScores] = useState<Record<string, string>>({});
  const [testNotes, setTestNotes] = useState('');

  const sessions = useMemo(
    () =>
      mod
        ? state.studySessions
            .filter((s) => s.moduleId === mod.id)
            .sort((a, b) => b.date.localeCompare(a.date))
        : [],
    [state.studySessions, mod],
  );

  const mockTests = useMemo(
    () =>
      mod
        ? state.mockTests
            .filter((t) => t.moduleId === mod.id)
            .sort((a, b) => a.date.localeCompare(b.date))
        : [],
    [state.mockTests, mod],
  );

  const chartData = useMemo(() => {
    return mockTests.map((t) => ({
      name: t.label,
      Overall: t.overall,
      ...t.sections,
    }));
  }, [mockTests]);

  if (!hydrated) return <LoadingSkeleton rows={5} />;

  if (!mod) {
    return (
      <EmptyState
        title="Modul persiapan tidak ditemukan"
        description="Kembali ke halaman Persiapan Belajar untuk memilih modul yang tersedia."
        actionLabel="Kembali ke Persiapan Belajar"
        onAction={() => router.push('/prep')}
      />
    );
  }

  const totalMinutes = sessions.reduce((acc, s) => acc + s.durationMinutes, 0);
  const doneCount = mod.checklist.filter((c) => c.done).length;
  const pct = mod.checklist.length === 0 ? 0 : Math.round((doneCount / mod.checklist.length) * 100);

  const handleAddChecklist = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCheckLabel.trim()) return;
    addPrepChecklistItem(mod.id, newCheckLabel.trim(), newCheckWeek.trim() || 'Fleksibel');
    setNewCheckLabel('');
  };

  const handleAddSession = (e: React.FormEvent) => {
    e.preventDefault();
    const mins = Number(sessMinutes);
    if (!sessFocus.trim() || !Number.isFinite(mins) || mins <= 0) return;
    addStudySession({
      moduleId: mod.id,
      date: sessDate,
      durationMinutes: mins,
      focus: sessFocus.trim(),
      notes: sessNotes.trim(),
    });
    setSessFocus('');
    setSessNotes('');
  };

  const handleAddMockTest = (e: React.FormEvent) => {
    e.preventDefault();
    const overallNum = Number(testOverall);
    if (!testLabel.trim() || !Number.isFinite(overallNum)) return;
    const parsedSections: Record<string, number> = {};
    for (const key of mod.sectionKeys) {
      const val = Number(sectionScores[key]);
      parsedSections[key] = Number.isFinite(val) && val > 0 ? val : overallNum;
    }
    addMockTest({
      moduleId: mod.id,
      date: testDate,
      label: testLabel.trim(),
      overall: overallNum,
      sections: parsedSections,
      notes: testNotes.trim(),
    });
    setTestLabel('');
    setTestNotes('');
  };

  return (
    <div className="space-y-6">
      <div>
        <Link
          href="/prep"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-indigo-700 mb-3"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Daftar Modul</span>
        </Link>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
          <div>
            <div className="text-xs font-semibold text-indigo-600">{mod.category}</div>
            <h1 className="text-2xl font-bold text-slate-900 mt-0.5">{mod.title}</h1>
            <p className="text-sm text-slate-600 mt-1">{mod.targetSummary}</p>
          </div>
          <div className="flex items-center gap-4 text-xs">
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5">
              <div className="text-slate-500">Progres Checklist</div>
              <div className="text-base font-bold font-mono tabular-nums text-indigo-700">
                {pct}% ({doneCount}/{mod.checklist.length})
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-2.5">
              <div className="text-slate-500">Total Jam Belajar</div>
              <div className="text-base font-bold font-mono tabular-nums text-slate-900">
                {(totalMinutes / 60).toFixed(1)} jam
              </div>
            </div>
          </div>
        </div>
      </div>

      {!isOwner && <ViewerReadOnlyNotice pageName={mod.title} />}

      {mod.requiredByPrograms && mod.requiredByPrograms.length > 0 && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-4 text-xs text-amber-950 space-y-1.5">
          <div className="font-bold flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Penanda Program yang Mewajibkan / Mempertimbangkan GRE General</span>
          </div>
          <ul className="list-disc pl-5 space-y-0.5 text-amber-900">
            {mod.requiredByPrograms.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Score Trend Chart (Recharts) */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-indigo-600" />
              <span>Grafik Tren Skor Tryout per Bagian</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              Memantau perkembangan tiap komponen terhadap garis target.
            </p>
          </div>
          {mod.targetScore && (
            <span className="text-xs font-mono font-semibold text-indigo-700 tabular-nums">
              Target Overall: {mod.targetScore}
              {mod.minBandScore ? ` • Min Band: ${mod.minBandScore}` : ''}
            </span>
          )}
        </div>

        {chartData.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-200 bg-slate-50/50 py-10 text-center text-xs text-slate-500">
            Belum ada data skor tryout untuk modul ini. Tambahkan hasil tryout di bawah untuk mulai
            melacak grafik tren.
          </div>
        ) : (
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
                <YAxis
                  domain={mod.id === 'prep-ielts' ? [4.5, 9] : ['auto', 'auto']}
                  tick={{ fontSize: 12, fill: '#475569' }}
                />
                <Tooltip
                  contentStyle={{
                    borderRadius: '10px',
                    borderColor: '#e2e8f0',
                    fontSize: '12px',
                  }}
                />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                {mod.targetScore && (
                  <ReferenceLine
                    y={mod.targetScore}
                    stroke="#4f46e5"
                    strokeDasharray="4 4"
                    label={{ value: `Target ${mod.targetScore}`, fontSize: 11, fill: '#4f46e5' }}
                  />
                )}
                {mod.minBandScore && (
                  <ReferenceLine
                    y={mod.minBandScore}
                    stroke="#f59e0b"
                    strokeDasharray="3 3"
                    label={{ value: `Min ${mod.minBandScore}`, fontSize: 11, fill: '#b45309' }}
                  />
                )}
                <Line
                  type="monotone"
                  dataKey="Overall"
                  stroke="#0f172a"
                  strokeWidth={2.5}
                  dot={{ r: 4 }}
                />
                {mod.sectionKeys.map((sec, idx) => (
                  <Line
                    key={sec}
                    type="monotone"
                    dataKey={sec}
                    stroke={LINE_COLORS[idx % LINE_COLORS.length]}
                    strokeWidth={2}
                    dot={{ r: 3 }}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Checklist */}
        <section className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-4">
          <h2 className="text-sm font-bold text-slate-900">Checklist &amp; Rencana Mingguan</h2>
          <div className="space-y-2.5">
            {mod.checklist.map((item) => (
              <div
                key={item.id}
                className="rounded-lg border border-slate-200/80 bg-slate-50/40 p-3 flex items-start justify-between gap-2"
              >
                <ThemedCheckbox
                  checked={item.done}
                  disabled={!isOwner}
                  onChange={() => togglePrepChecklist(mod.id, item.id)}
                  label={item.label}
                  description={`Rencana: ${item.weekPlan}`}
                />
              </div>
            ))}
          </div>

          {isOwner && (
            <form onSubmit={handleAddChecklist} className="pt-3 border-t border-slate-100 space-y-3">
              <ThemedInput
                label="Tambah Item Checklist"
                value={newCheckLabel}
                onChange={(e) => setNewCheckLabel(e.target.value)}
                placeholder="Contoh: Drill Writing Task 2 opini"
              />
              <div className="flex items-end gap-2">
                <ThemedInput
                  label="Minggu Target"
                  value={newCheckWeek}
                  onChange={(e) => setNewCheckWeek(e.target.value)}
                  wrapperClassName="flex-1"
                />
                <button
                  type="submit"
                  className="h-10 inline-flex items-center gap-1 rounded-lg bg-indigo-600 px-3.5 text-xs font-semibold text-white hover:bg-indigo-700 shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Tambah</span>
                </button>
              </div>
            </form>
          )}
        </section>

        {/* Right: Study Sessions + Mock Test Recorder */}
        <div className="lg:col-span-7 space-y-6">
          {/* Log Sesi Belajar */}
          <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-indigo-600" />
              <span>Log Sesi Belajar</span>
            </h2>

            {isOwner && (
              <form
                onSubmit={handleAddSession}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <ThemedDatePicker
                    label="Tanggal Sesi (WIB)"
                    value={sessDate}
                    onChange={setSessDate}
                  />
                  <ThemedInput
                    label="Durasi (Menit)"
                    type="number"
                    min={10}
                    max={480}
                    step={15}
                    value={sessMinutes}
                    onChange={(e) => setSessMinutes(e.target.value)}
                  />
                </div>
                <ThemedInput
                  label="Fokus Materi"
                  required
                  value={sessFocus}
                  onChange={(e) => setSessFocus(e.target.value)}
                  placeholder="Contoh: Writing Task 2 — Essay Coherence"
                />
                <ThemedTextarea
                  label="Catatan Evaluasi"
                  rows={2}
                  value={sessNotes}
                  onChange={(e) => setSessNotes(e.target.value)}
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Catat Sesi Belajar
                  </button>
                </div>
              </form>
            )}

            <div className="divide-y divide-slate-100">
              {sessions.length === 0 ? (
                <p className="text-xs text-slate-500 py-4">Belum ada sesi belajar tercatat.</p>
              ) : (
                sessions.map((s) => (
                  <div key={s.id} className="py-3 flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="text-xs font-semibold text-slate-900">{s.focus}</div>
                      {s.notes && <p className="text-xs text-slate-500 mt-0.5">{s.notes}</p>}
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-mono font-semibold tabular-nums text-indigo-700">
                        {s.durationMinutes} mnt
                      </div>
                      <div className="text-[11px] font-mono text-slate-400">
                        {formatDateWIB(s.date)}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Input Skor Tryout */}
          {isOwner && (
            <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
              <h2 className="text-sm font-bold text-slate-900">Catat Skor Tryout Baru</h2>
              <form onSubmit={handleAddMockTest} className="space-y-3.5">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <ThemedDatePicker label="Tanggal Tryout" value={testDate} onChange={setTestDate} />
                  <ThemedInput
                    label="Label Tryout"
                    required
                    value={testLabel}
                    onChange={(e) => setTestLabel(e.target.value)}
                    placeholder="Contoh: Tryout #4 (Cambridge 19)"
                  />
                  <ThemedInput
                    label="Skor Overall"
                    type="number"
                    step={mod.id === 'prep-ielts' ? 0.5 : 1}
                    min={0}
                    max={340}
                    required
                    value={testOverall}
                    onChange={(e) => setTestOverall(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {mod.sectionKeys.map((sec) => (
                    <ThemedInput
                      key={sec}
                      label={sec}
                      type="number"
                      step={mod.id === 'prep-ielts' ? 0.5 : 1}
                      min={0}
                      max={170}
                      value={sectionScores[sec] ?? ''}
                      onChange={(e) =>
                        setSectionScores((prev) => ({ ...prev, [sec]: e.target.value }))
                      }
                      placeholder={mod.id === 'prep-ielts' ? '6.5' : '0'}
                    />
                  ))}
                </div>
                <ThemedInput
                  label="Catatan Hasil"
                  value={testNotes}
                  onChange={(e) => setTestNotes(e.target.value)}
                  placeholder="Area kelemahan yang perlu diperbaiki..."
                />
                <div className="flex justify-end">
                  <button
                    type="submit"
                    className="rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                  >
                    Simpan Skor Tryout
                  </button>
                </div>
              </form>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
