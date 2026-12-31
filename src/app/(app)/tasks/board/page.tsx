import { getCurrentUser } from "@/lib/auth";
import { listKanbanTasks, listTaskFormOptions } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { ViewerReadOnlyNotice } from "@/components/ui/viewer-notice";

export default async function TasksBoardPage() {
  const [user, tasks, options] = await Promise.all([
    getCurrentUser(),
    listKanbanTasks(),
    listTaskFormOptions(),
  ]);
  const canMutate = user?.role === "OWNER";

  return (
    <section className="space-y-6">
      <PageHeader
        title="Kanban Tugas"
        description="Papan status tugas. Geser kartu untuk mengubah status atau urutan."
      />
      {user?.role === "VIEWER" ? <ViewerReadOnlyNotice pageName="Kanban Tugas" /> : null}
      <KanbanBoard
        key={tasks.map((task) => `${task.id}:${task.status}:${task.position}`).join("|")}
        initialTasks={tasks.map((task) => ({
          id: task.id,
          title: task.title,
          status: task.status,
          priority: task.priority,
          dueDate: task.dueDate ? task.dueDate.toISOString() : null,
          position: task.position,
        }))}
        options={options}
        canMutate={canMutate}
      />
    </section>
  );
}
