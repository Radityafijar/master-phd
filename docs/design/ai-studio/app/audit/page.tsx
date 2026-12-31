'use client';

import React, { useMemo, useState } from 'react';
import { useApp } from '@/components/AppProvider';
import { formatDateTimeWIB } from '@/lib/domain';
import {
  EmptyState,
  ExternalLinkSafe,
  LoadingSkeleton,
  PageHeader,
  ViewerReadOnlyNotice,
} from '@/components/ui/CommonUI';
import { ThemedInput, ThemedSelect } from '@/components/ui/FormControls';

export default function AuditLogPage() {
  const { state, hydrated, isOwner } = useApp();
  const [search, setSearch] = useState('');
  const [actorRole, setActorRole] = useState('ALL');

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return state.auditLogs.filter((log) => {
      if (actorRole !== 'ALL' && log.actorRole !== actorRole) return false;
      if (
        q &&
        !`${log.action} ${log.entityKey} ${log.summary} ${log.actor}`.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [state.auditLogs, search, actorRole]);

  if (!hydrated) return <LoadingSkeleton rows={6} />;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Log"
        description="Catatan kronologis permanen untuk setiap ingest worker, keputusan Review Queue, perubahan tahap aplikasi, dan mutasi data (WIB)."
      />

      {!isOwner && <ViewerReadOnlyNotice pageName="Audit Log" />}

      <section className="rounded-xl border border-slate-200 bg-white p-4 grid grid-cols-1 md:grid-cols-2 gap-3">
        <ThemedInput
          type="search"
          aria-label="Cari riwayat audit"
          placeholder="Cari aksi, PRG-038, aktor, atau ringkasan..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onClear={() => setSearch('')}
        />
        <ThemedSelect
          ariaLabel="Filter Peran Aktor"
          value={actorRole}
          onChange={setActorRole}
          options={[
            { value: 'ALL', label: 'Semua Aktor' },
            { value: 'OWNER', label: 'Owner (Raditya)' },
            { value: 'WORKER', label: 'Worker AI (HMAC)' },
            { value: 'SYSTEM', label: 'Sistem' },
          ]}
        />
      </section>

      {filtered.length === 0 ? (
        <EmptyState
          title="Tidak ada entri audit ditemukan"
          description="Reset pencarian atau filter peran aktor."
          actionLabel="Reset Filter"
          onAction={() => {
            setSearch('');
            setActorRole('ALL');
          }}
        />
      ) : (
        <div className="rounded-xl border border-slate-200 bg-white overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[960px]">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/80 text-xs font-semibold text-slate-600">
                <th className="py-3 px-4">Waktu (WIB)</th>
                <th className="py-3 px-4">Aktor</th>
                <th className="py-3 px-4">Aksi &amp; Entitas</th>
                <th className="py-3 px-4">Ringkasan &amp; Before / After</th>
                <th className="py-3 px-4">Sumber</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filtered.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/60 align-top">
                  <td className="py-3.5 px-4 font-mono tabular-nums text-slate-600 whitespace-nowrap">
                    {formatDateTimeWIB(log.timestamp)}
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-semibold text-slate-900">{log.actor}</div>
                    <div className="text-[11px] font-mono text-indigo-700 mt-0.5">
                      {log.actorRole}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    <div className="font-mono font-semibold text-slate-900">{log.action}</div>
                    <div className="text-slate-500 mt-0.5">
                      {log.entityType} · <span className="font-mono">{log.entityKey}</span>
                    </div>
                  </td>
                  <td className="py-3.5 px-4 max-w-md space-y-1">
                    <div className="text-slate-900 font-medium">{log.summary}</div>
                    <div className="text-[11px] font-mono text-slate-500 break-all">
                      Sebelum: {log.beforeSummary}
                    </div>
                    <div className="text-[11px] font-mono text-emerald-700 break-all">
                      Sesudah: {log.afterSummary}
                    </div>
                  </td>
                  <td className="py-3.5 px-4">
                    {log.source.startsWith('http') ? (
                      <ExternalLinkSafe url={log.source} label="Tautan Sumber" />
                    ) : (
                      <span className="text-slate-600">{log.source}</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
