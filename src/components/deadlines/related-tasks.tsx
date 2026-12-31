import { PriorityBadge } from "@/components/tasks/priority-badge";
import { StatusBadge } from "@/components/tasks/status-badge";
import { formatDateWib } from "@/lib/dates";
import type { Priority, TaskStatus } from "@prisma/client";

export function RelatedTasks({
  tasks,
}: {
  tasks: Array<{
    id: string;
    title: string;
    dueDate: Date | null;
    priority: Priority;
    status: TaskStatus;
  }>;
}) {
  return (
    <div>
      <h2 className="font-semibold">Related Tasks</h2>
      <p className="sr-only">Tugas tertaut</p>
      {tasks.length === 0 ? (
        <p className="mt-2 text-sm text-slate-600">Belum ada tugas yang ditautkan.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {tasks.map((task) => (
            <li key={task.id} className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-slate-900">{task.title}</p>
                <p className="text-xs text-slate-500">{formatDateWib(task.dueDate)}</p>
              </div>
              <div className="flex gap-2">
                <PriorityBadge priority={task.priority} />
                <StatusBadge status={task.status} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
