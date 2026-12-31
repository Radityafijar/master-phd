'use client';

import React, { useState } from 'react';
import {
  Cloud,
  Copy,
  Download,
  KeyRound,
  Plus,
  RefreshCw,
  RotateCcw,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { useApp } from '@/components/AppProvider';
import { formatDateTimeWIB, toCsv } from '@/lib/domain';
import {
  ErrorBanner,
  LoadingSkeleton,
  PageHeader,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import { ThemedInput, ThemedSwitch } from '@/components/ui/FormControls';

export default function SettingsPage() {
  const {
    state,
    hydrated,
    isOwner,
    authUser,
    cloudStatus,
    cloudError,
    signInGoogle,
    syncToCloud,
    addViewerEmail,
    removeViewerEmail,
    addWorkerClient,
    rotateWorkerKey,
    toggleWorkerClient,
    resetDemoData,
    pushToast,
  } = useApp();

  const [viewerEmail, setViewerEmail] = useState('');
  const [workerName, setWorkerName] = useState('');
  const [workerCallback, setWorkerCallback] = useState('https://');
  const [revealedSecret, setRevealedSecret] = useState<{ keyId: string; secret: string } | null>(
    null,
  );

  const handleAddViewer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!viewerEmail.trim() || !viewerEmail.includes('@')) return;
    addViewerEmail(viewerEmail);
    setViewerEmail('');
  };

  const handleCreateWorker = (e: React.FormEvent) => {
    e.preventDefault();
    if (!workerName.trim()) return;
    const created = addWorkerClient(workerName, workerCallback);
    if (created) {
      setRevealedSecret({ keyId: created.keyId, secret: created.secretOnce });
      setWorkerName('');
      setWorkerCallback('https://');
    }
  };

  const downloadFile = (filename: string, content: string, mime: string) => {
    const blob = new Blob([content], { type: mime });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    pushToast(`Berkas ${filename} berhasil diunduh.`);
  };

  const exportJson = () => {
    downloadFile(
      `grad-school-pm-raditya-${new Date().toISOString().slice(0, 10)}.json`,
      JSON.stringify(state, null, 2),
      'application/json',
    );
  };

  const exportProgramsCsv = () => {
    const rows = state.programs.map((p) => ({
      externalKey: p.externalKey,
      university: p.university,
      programName: p.programName,
      country: p.country,
      windowTag: p.windowTag,
      tier: p.tier,
      deadline: p.deadline,
      isEstimated: p.isEstimatedDeadline,
      greRequired: p.greRequired,
      ieltsMin: p.ieltsMinOverall,
      fundingType: p.fundingType,
      sourceUrl: p.sourceUrl,
      verifiedAt: p.verifiedAt,
    }));
    downloadFile(
      `programs-raditya-${new Date().toISOString().slice(0, 10)}.csv`,
      toCsv(rows),
      'text/csv;charset=utf-8;',
    );
  };

  if (!hydrated) return <LoadingSkeleton rows={4} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Pengaturan Workspace, Viewer & Worker"
        description="Kelola profil pemilik, sinkronisasi penyimpanan lokal, akun viewer keluarga, kunci HMAC worker AI, serta ekspor cadangan JSON/CSV."
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Pengaturan" />}

      {cloudError && <ErrorBanner message={cloudError} onRetry={syncToCloud} />}

      {/* Cloud cloud store Sync & Profile */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Cloud className="w-4 h-4 text-indigo-600" />
              <span>Profil &amp; Sinkronisasi penyimpanan lokal</span>
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              {state.profile.ownerName} · {state.profile.background}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {authUser ? (
              <button
                type="button"
                onClick={syncToCloud}
                disabled={cloudStatus === 'syncing'}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${cloudStatus === 'syncing' ? 'animate-spin' : ''}`} />
                <span>
                  {cloudStatus === 'syncing' ? 'Menyinkronkan...' : 'Sinkronkan ke cloud store'}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={signInGoogle}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Cloud className="w-3.5 h-3.5" />
                <span>Hubungkan Akun Google</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Email Pemilik</div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5">
              {authUser?.email || state.profile.ownerEmail}
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Zona Waktu Tampilan</div>
            <div className="font-mono font-semibold text-slate-900 mt-0.5">
              {state.profile.timezone} (WIB)
            </div>
          </div>
          <div className="rounded-lg bg-slate-50 p-3">
            <div className="text-slate-500">Jendela Target Studi</div>
            <div className="font-semibold text-slate-900 mt-0.5">{state.profile.targetWindow}</div>
          </div>
        </div>
      </section>

      {/* Viewer Accounts */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <UserPlus className="w-4 h-4 text-indigo-600" />
            <span>Akun Viewer (Keluarga — Hanya Baca)</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Maksimal 5 email keluarga yang dapat melihat ringkasan, kalender, dan matriks keluarga tanpa hak ubah.
          </p>
        </div>

        <div className="divide-y divide-slate-100 rounded-lg border border-slate-200">
          {state.profile.viewerEmails.map((em) => (
            <div key={em} className="px-4 py-2.5 flex items-center justify-between text-xs">
              <span className="font-mono text-slate-800">{em}</span>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => removeViewerEmail(em)}
                  aria-label={`Hapus viewer ${em}`}
                  className="text-slate-400 hover:text-rose-600 p-1"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))}
        </div>

        {isOwner && (
          <form onSubmit={handleAddViewer} className="flex flex-col sm:flex-row gap-2.5">
            <ThemedInput
              type="email"
              aria-label="Email Viewer Baru"
              placeholder="istri@email.com"
              value={viewerEmail}
              onChange={(e) => setViewerEmail(e.target.value)}
              wrapperClassName="flex-1"
            />
            <button
              type="submit"
              className="h-10 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700 shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah Viewer</span>
            </button>
          </form>
        )}
      </section>

      {/* Worker Clients Management */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 space-y-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <KeyRound className="w-4 h-4 text-indigo-600" />
            <span>Worker AI Clients &amp; Kunci HMAC-SHA256</span>
          </h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Buat kunci baru, rotasi secret HMAC, atau atur URL webhook keluar untuk bot riset eksternal.
          </p>
        </div>

        {revealedSecret && (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-2 text-xs">
            <div className="font-bold text-amber-950">
              Simpan Secret HMAC Ini Sekarang (Hanya Ditampilkan Sekali):
            </div>
            <div className="flex items-center justify-between gap-2 rounded-lg bg-white border border-amber-200 px-3 py-2 font-mono text-slate-900">
              <span className="truncate">
                {revealedSecret.keyId} : {revealedSecret.secret}
              </span>
              <button
                type="button"
                onClick={() => {
                  void navigator.clipboard?.writeText(revealedSecret.secret);
                  pushToast('Secret HMAC disalin ke clipboard.');
                }}
                aria-label="Salin secret HMAC"
                className="text-indigo-600 hover:text-indigo-800 shrink-0"
              >
                <Copy className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div className="space-y-3">
          {state.workerClients.map((wc) => (
            <div
              key={wc.id}
              className="rounded-xl border border-slate-200 p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="space-y-1 text-xs">
                <div className="font-bold text-sm text-slate-900">{wc.name}</div>
                <div className="font-mono text-slate-600">
                  Key ID: <strong className="text-slate-900">{wc.keyId}</strong> · Secret:{' '}
                  {wc.secretPreview}
                </div>
                <div className="text-slate-500">
                  Webhook Callback: <span className="font-mono">{wc.callbackUrl || 'Polling saja'}</span>
                </div>
                <div className="text-slate-400 font-mono">
                  Terakhir aktif: {wc.lastSeenAt === '—' ? 'Belum pernah' : formatDateTimeWIB(wc.lastSeenAt)}
                </div>
              </div>

              {isOwner && (
                <div className="flex items-center gap-3 shrink-0 flex-wrap">
                  <ThemedSwitch
                    checked={wc.isActive}
                    onChange={() => toggleWorkerClient(wc.id)}
                    label={wc.isActive ? 'Aktif' : 'Nonaktif'}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const nextSecret = rotateWorkerKey(wc.id);
                      if (nextSecret) {
                        setRevealedSecret({ keyId: wc.keyId, secret: nextSecret });
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Rotasi Kunci</span>
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>

        {isOwner && (
          <form
            onSubmit={handleCreateWorker}
            className="pt-3 border-t border-slate-100 grid grid-cols-1 md:grid-cols-3 gap-3 items-end"
          >
            <ThemedInput
              label="Nama Worker Baru"
              value={workerName}
              onChange={(e) => setWorkerName(e.target.value)}
              placeholder="Contoh: ResearchBot-Beta"
            />
            <ThemedInput
              label="Callback Webhook URL (Opsional)"
              type="url"
              value={workerCallback}
              onChange={(e) => setWorkerCallback(e.target.value)}
            />
            <button
              type="submit"
              className="h-10 inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-4 text-xs font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Buat Kunci Worker</span>
            </button>
          </form>
        )}
      </section>

      {/* Export & Reset */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-sm font-bold text-slate-900">Ekspor Data &amp; Pemulihan Seed</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Unduh seluruh backup workspace dalam format JSON atau tabel program dalam CSV.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <button
            type="button"
            onClick={exportJson}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor JSON</span>
          </button>
          <button
            type="button"
            onClick={exportProgramsCsv}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Ekspor CSV Program</span>
          </button>
          {isOwner && (
            <button
              type="button"
              onClick={resetDemoData}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-100"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Data Awal</span>
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
