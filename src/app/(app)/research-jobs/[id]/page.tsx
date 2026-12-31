import { notFound } from "next/navigation";
import { requireOwnerPage } from "@/lib/owner-page";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { formatDateTimeWib } from "@/lib/dates";

export default async function ResearchJobDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireOwnerPage();
  const { id } = await params;
  const job = await prisma.researchJob.findUnique({
    where: { id },
    include: {
      worker: true,
      batches: { include: { items: true }, orderBy: { receivedAt: "desc" } },
    },
  });
  if (!job) notFound();

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={job.title} />
      <PageHeader title={job.title} description={job.instructions} />
      <Card>
        <p className="text-sm text-slate-600">Status: {job.status}</p>
        <p className="text-sm text-slate-600">Target: {job.targetType ?? "—"} {job.targetKey ?? ""}</p>
        <p className="text-sm text-slate-600">Worker: {job.worker?.name ?? "Belum diklaim"}</p>
        <p className="text-sm text-slate-600">Lease: {formatDateTimeWib(job.leaseUntil)}</p>
      </Card>
      <div className="space-y-3">
        {job.batches.map((batch) => (
          <Card key={batch.id}>
            <h2 className="font-semibold">Batch {batch.id}</h2>
            <p className="text-sm text-slate-600">{batch.itemCount} item · {formatDateTimeWib(batch.receivedAt)}</p>
          </Card>
        ))}
      </div>
    </section>
  );
}
