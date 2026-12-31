import { requireOwnerPage } from "@/lib/owner-page";
import { listTasks } from "@/lib/queries/later";
import { PageHeader } from "@/components/ui/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { formatDateWib } from "@/lib/dates";
import type { TaskStatus } from "@prisma/client";

const COLUMNS: Array<{ status: TaskStatus; label: string }> = [
  { status: "BACKLOG", label: "Backlog" },
  { status: "TODO", label: "To Do" },
  { status: "IN_PROGRESS", label: "In Progress" },
  { status: "BLOCKED", label: "Blocked" },
  { status: "REVIEW", label: "Review" },
  { status: "DONE", label: "Done" },
];

export default async function TasksBoardPage() {
  await requireOwnerPage();
  const tasks = await listTasks();

  return (
    <section className="space-y-6">
      <PageHeader
        title="Kanban Tugas"
        description="Papan status tugas dari model Task. Drag-and-drop dan CRUD menyusul pada issue #25–#26."
      />
      {tasks.length === 0 ? (
        <EmptyState
          title="Belum ada tugas"
          description="Kolom Kanban siap dipakai. Tambah tugas akan tersedia setelah MVP 2."
        />
      ) : (
        <div className="grid gap-3 overflow-x-auto md:grid-cols-3 xl:grid-cols-6">
          {COLUMNS.map((column) => {
            const items = tasks.filter((task) => task.status === column.status);
            return (
              <div
                key={column.status}
                className="min-w-[180px] rounded-xl border border-slate-200 bg-white p-3"
              >
                <h2 className="text-xs font-semibold text-slate-700">
                  {column.label} · {items.length}
                </h2>
                <ul className="mt-3 space-y-2">
                  {items.map((task) => (
                    <li
                      key={task.id}
                      className="rounded-lg border border-slate-100 bg-slate-50 p-2 text-sm"
                    >
                      <p className="font-medium text-slate-900">{task.title}</p>
                      <p className="text-xs text-slate-500">
                        {task.priority} · {formatDateWib(task.dueDate)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
