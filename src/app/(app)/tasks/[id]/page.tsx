import Link from "next/link";
import { notFound } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { getTaskById } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { Card } from "@/components/ui/card";
import { PriorityBadge } from "@/components/tasks/priority-badge";
import { StatusBadge } from "@/components/tasks/status-badge";
import { SetBreadcrumbLabel } from "@/components/layout/set-breadcrumb-label";
import { formatDateWib } from "@/lib/dates";
import { incompleteBlockers } from "@/lib/dependencies";

export default async function TaskDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const [user, task] = await Promise.all([getCurrentUser(), getTaskById(id)]);
  if (!task) {
    notFound();
  }
  const blockers = incompleteBlockers(task.dependsOn);

  return (
    <section className="space-y-6">
      <SetBreadcrumbLabel label={task.title} />
      <PageHeader
        title={task.title}
        description="Detail tugas"
        actions={
          <Link
            href="/tasks"
            className="inline-flex rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700"
          >
            Kembali ke daftar
          </Link>
        }
      />
      <Card className="space-y-3">
        <div className="flex flex-wrap gap-2">
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} />
        </div>
        <p className="text-sm text-slate-600">{task.description ?? "—"}</p>
        <p className="text-sm">Mulai: {formatDateWib(task.startDate)}</p>
        <p className="text-sm">Jatuh tempo: {formatDateWib(task.dueDate)}</p>
        {blockers.length > 0 ? (
          <p className="text-sm font-medium text-rose-700">
            Blocked by: {blockers.map((item) => item.title).join(", ")}
          </p>
        ) : null}
        {task.deadline ? (
          <p className="text-sm">
            Deadline:{" "}
            <Link href={`/deadlines/${task.deadline.id}`} className="text-indigo-700 hover:underline">
              {task.deadline.title}
            </Link>
          </p>
        ) : null}
        {user?.role === "OWNER" ? (
          <Link href="/tasks" className="text-sm text-indigo-700 hover:underline">
            Edit di daftar tugas
          </Link>
        ) : null}
      </Card>
    </section>
  );
}
