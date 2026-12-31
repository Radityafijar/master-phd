import { requireOwnerPage } from "@/lib/owner-page";
import { listAuditLogs } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateTimeWib } from "@/lib/dates";

export default async function AuditPage() {
  await requireOwnerPage();
  const logs = await listAuditLogs();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Audit Log"
        description="Jejak aksi pengguna, worker, dan sistem. Pencatatan penuh menyusul pada issue #53."
      />
      {logs.length === 0 ? (
        <EmptyState
          title="Belum ada entri audit"
          description="AuditLog akan terisi setelah aksi review atau ingest dicatat."
        />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-left">
                <th className="p-3">Waktu</th>
                <th className="p-3">Aktor</th>
                <th className="p-3">Aksi</th>
                <th className="p-3">Entitas</th>
              </tr>
            </thead>
            <tbody>
              {logs.map((log) => (
                <tr key={log.id} className="border-b border-slate-100">
                  <td className="p-3 font-mono text-xs tabular-nums">
                    {formatDateTimeWib(log.createdAt)}
                  </td>
                  <td className="p-3">{log.actorType}</td>
                  <td className="p-3">{log.action}</td>
                  <td className="p-3">
                    {log.entity ?? "—"} {log.entityKey ?? ""}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
