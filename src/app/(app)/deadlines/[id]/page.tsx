import { notFound } from "next/navigation";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { ConfidenceBadge } from "@/components/deadlines/confidence-badge";
import { RelatedTasks } from "@/components/deadlines/related-tasks";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { formatDateWib } from "@/lib/dates";

export default async function DeadlineDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const deadline = await prisma.deadline.findUnique({
    where: { id },
    include: {
      program: true,
      scholarship: true,
      tasks: { orderBy: [{ priority: "asc" }, { dueDate: "asc" }] },
    },
  });
  if (!deadline) {
    notFound();
  }

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={deadline.title} />
      <PageHeader
        title={deadline.title}
        description={`Jatuh tempo ${formatDateWib(deadline.date)}`}
        actions={
          <Link
            href="/deadlines"
            className="inline-flex rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
          >
            Kembali ke daftar
          </Link>
        }
      />
      <Card className="space-y-2">
        <ConfidenceBadge confidence={deadline.confidence} />
        {deadline.program ? (
          <p className="text-sm">
            Program:{" "}
            <Link href={`/programs/${deadline.program.id}`} className="text-indigo-700 hover:underline">
              {deadline.program.name}
            </Link>
          </p>
        ) : null}
        {deadline.scholarship ? (
          <p className="text-sm">
            Beasiswa:{" "}
            <Link
              href={`/scholarships/${deadline.scholarship.id}`}
              className="text-indigo-700 hover:underline"
            >
              {deadline.scholarship.name}
            </Link>
          </p>
        ) : null}
      </Card>
      <Card>
        <RelatedTasks tasks={deadline.tasks} />
      </Card>
    </section>
  );
}
