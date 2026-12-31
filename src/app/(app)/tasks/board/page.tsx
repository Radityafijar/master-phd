import { getCurrentUser } from "@/lib/auth";
import { listKanbanTasks, listTaskFormOptions } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { KanbanBoard } from "@/components/kanban/kanban-board";
import { KanbanFilters } from "@/components/kanban/kanban-filters";
import { ViewerReadOnlyNotice } from "@/components/ui/viewer-notice";
import { incompleteBlockers } from "@/lib/dependencies";
import { deadlineBadgeLabel } from "@/lib/deadline-link";
import {
  parseKanbanFilters,
  taskMatchesKanbanFilters,
} from "@/lib/kanban-filters";

export default async function TasksBoardPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const filters = parseKanbanFilters(params);
  const [user, tasks, options] = await Promise.all([
    getCurrentUser(),
    listKanbanTasks(),
    listTaskFormOptions(),
  ]);
  const canMutate = user?.role === "OWNER";
  const mapped = tasks.map((task) => {
    const blockers = incompleteBlockers(task.dependsOn);
    return {
      id: task.id,
      title: task.title,
      status: task.status,
      priority: task.priority,
      dueDate: task.dueDate ? task.dueDate.toISOString() : null,
      position: task.position,
      goalId: task.milestone?.goalId ?? task.milestone?.goal.id ?? null,
      applicationId: task.applicationId,
      prepModuleId: task.prepModuleId,
      blockedBy: blockers.map((item) => item.title),
      deadlineBadge: task.deadline
        ? deadlineBadgeLabel(
            task.deadline.title,
            task.deadline.date,
            task.deadline.program?.name,
          )
        : null,
    };
  });
  const visible = mapped.filter((task) => taskMatchesKanbanFilters(task, filters));

  return (
    <section className="space-y-6">
      <PageHeader
        title="Kanban Tugas"
        description="Papan status tugas. Geser kartu untuk mengubah status atau urutan."
      />
      {user?.role === "VIEWER" ? <ViewerReadOnlyNotice pageName="Kanban Tugas" /> : null}
      <KanbanFilters
        filters={filters}
        goals={options.goals}
        applications={options.applications}
        prepModules={options.prepModules}
      />
      <KanbanBoard
        key={`${visible.map((task) => `${task.id}:${task.status}:${task.position}`).join("|")}|${JSON.stringify(filters)}`}
        initialTasks={visible}
        options={options}
        canMutate={canMutate}
      />
    </section>
  );
}
