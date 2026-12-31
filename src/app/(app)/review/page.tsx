import { requireOwnerPage } from "@/lib/owner-page";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { ReviewQueue } from "@/components/review/review-queue";
import type { IngestEntity, ReviewStatus } from "@prisma/client";

export default async function ReviewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireOwnerPage();
  const params = await searchParams;
  const entity = (Array.isArray(params.entity) ? params.entity[0] : params.entity) as
    | IngestEntity
    | undefined;
  const status = ((Array.isArray(params.status) ? params.status[0] : params.status) ??
    "PENDING_REVIEW") as ReviewStatus;

  const items = await prisma.reviewItem.findMany({
    where: {
      ...(entity ? { entity } : {}),
      status,
    },
    include: { batch: { include: { job: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <section className="space-y-6">
      <PageHeader
        title="Review Queue"
        description="Bandingkan data usulan worker dengan data live, lalu setujui, edit, atau tolak."
      />
      <form className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-4 text-sm">
        <label>
          Entity
          <select name="entity" defaultValue={entity ?? ""} className="ml-2 rounded-lg border px-2 py-1">
            <option value="">Semua</option>
            {[
              "UNIVERSITY",
              "PROGRAM",
              "SCHOLARSHIP",
              "DEADLINE",
              "REQUIREMENT",
              "SOURCE",
              "SUPERVISOR",
              "LAB",
              "PUBLICATION",
              "RESEARCH_AREA",
              "RESEARCH_IDEA",
              "OUTREACH_ATTEMPT",
              "COMMUNITY",
              "TIP",
            ].map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </label>
        <label>
          Status
          <select name="status" defaultValue={status} className="ml-2 rounded-lg border px-2 py-1">
            <option value="PENDING_REVIEW">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="SUPERSEDED">Superseded</option>
          </select>
        </label>
        <button className="rounded-lg bg-indigo-600 px-3 py-1 text-xs font-semibold text-white" type="submit">
          Filter
        </button>
      </form>
      {items.length === 0 ? (
        <EmptyState
          title="Antrean review kosong"
          description="Belum ada ReviewItem untuk filter ini."
        />
      ) : (
        <ReviewQueue
          items={items.map((item) => ({
            id: item.id,
            entity: item.entity,
            externalKey: item.externalKey,
            operation: item.currentData ? "UPDATE" : "CREATE",
            status: item.status,
            proposedData: item.proposedData as Record<string, unknown>,
            currentData: (item.currentData as Record<string, unknown> | null) ?? null,
            sourceUrl: item.sourceUrl,
            batch: { job: item.batch.job ? { id: item.batch.job.id, title: item.batch.job.title } : null },
          }))}
        />
      )}
    </section>
  );
}
