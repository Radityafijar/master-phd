import { getCurrentUser } from "@/lib/auth";
import { listTaskFormOptions, listTasks } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { TaskCard } from "@/components/tasks/task-card";
import { TaskForm } from "@/components/tasks/task-form";
import { ViewerReadOnlyNotice } from "@/components/ui/viewer-notice";
import { parseStatusFilter } from "@/lib/task-meta";

export default async function TasksPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const statusParam = Array.isArray(params.status) ? params.status[0] : params.status;
  const statuses = parseStatusFilter(statusParam ?? null);
  const [user, tasks, options] = await Promise.all([
    getCurrentUser(),
    listTasks(),
    listTaskFormOptions(),
  ]);
  const canMutate = user?.role === "OWNER";
  const visible = statuses
    ? tasks.filter((task) => statuses.includes(task.status))
    : tasks;

  return (
    <section className="space-y-6">
      <PageHeader
        title="Daftar Tugas"
        description="Tugas aplikasi dengan status, prioritas, dan tautan ke milestone, aplikasi, prep, atau deadline."
      />
      {user?.role === "VIEWER" ? <ViewerReadOnlyNotice pageName="Daftar Tugas" /> : null}
      {canMutate ? <TaskForm options={options} /> : null}
      {visible.length === 0 ? (
        <EmptyState
          title="Belum ada tugas"
          description="Buat tugas pertama untuk mulai melacak pekerjaan aplikasi."
        />
      ) : (
        <div className="space-y-3">
          {visible.map((task) => (
            <TaskCard key={task.id} task={task} canMutate={canMutate} options={options} />
          ))}
        </div>
      )}
    </section>
  );
}
