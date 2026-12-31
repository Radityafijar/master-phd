import { requireOwnerPage } from "@/lib/owner-page";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { AuditLogTable } from "@/components/audit/audit-log-table";
import type { Prisma } from "@prisma/client";

export default async function AuditPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwnerPage();
  const params = await searchParams;
  const get = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const page = Math.max(Number(get("page") ?? "1") || 1, 1);
  const take = 50;
  const where: Prisma.AuditLogWhereInput = {
    ...(get("action") ? { action: get("action") } : {}),
    ...(get("entity") ? { entity: get("entity") } : {}),
    ...(get("actor") ? { actorType: get("actor") } : {}),
    ...(get("q") ? { entityKey: { contains: get("q"), mode: "insensitive" } } : {}),
    ...(get("from") || get("to")
      ? {
          createdAt: {
            ...(get("from") ? { gte: new Date(get("from")!) } : {}),
            ...(get("to") ? { lte: new Date(`${get("to")}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * take,
      take,
    }),
  ]);

  return (
    <section className="space-y-6">
      <PageHeader
        title="Audit Log"
        description="Jejak ingest, review, dan perubahan worker. 50 entri per halaman."
      />
      <form className="grid gap-2 rounded-xl border border-slate-200 bg-white p-4 text-sm md:grid-cols-3">
        <input name="action" defaultValue={get("action") ?? ""} placeholder="Action" className="rounded-lg border px-2 py-1" />
        <input name="entity" defaultValue={get("entity") ?? ""} placeholder="Entity" className="rounded-lg border px-2 py-1" />
        <input name="actor" defaultValue={get("actor") ?? ""} placeholder="Actor" className="rounded-lg border px-2 py-1" />
        <input name="q" defaultValue={get("q") ?? ""} placeholder="Cari entity key" className="rounded-lg border px-2 py-1" />
        <input name="from" type="date" defaultValue={get("from") ?? ""} className="rounded-lg border px-2 py-1" />
        <input name="to" type="date" defaultValue={get("to") ?? ""} className="rounded-lg border px-2 py-1" />
        <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white" type="submit">
          Filter
        </button>
      </form>
      {items.length === 0 ? (
        <EmptyState title="Belum ada entri audit" description="Log akan terisi setelah ingest atau review." />
      ) : (
        <AuditLogTable
          items={items.map((item) => ({
            id: item.id,
            createdAt: item.createdAt.toISOString(),
            actorType: item.actorType,
            actorId: item.actorId,
            action: item.action,
            entity: item.entity,
            entityKey: item.entityKey,
            before: (item.before as Record<string, unknown> | null) ?? null,
            after: (item.after as Record<string, unknown> | null) ?? null,
            sourceUrl: item.sourceUrl,
          }))}
        />
      )}
      <p className="text-xs text-slate-500">
        Halaman {page} · {total} entri
      </p>
    </section>
  );
}
