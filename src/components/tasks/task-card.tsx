"use client";

import { useRouter } from "next/navigation";
import type { Priority, TaskStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PriorityBadge } from "@/components/tasks/priority-badge";
import { StatusBadge } from "@/components/tasks/status-badge";
import { formatDateWib } from "@/lib/dates";
import { TASK_STATUSES, TASK_STATUS_LABELS } from "@/lib/task-meta";

export type TaskCardData = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | Date | null;
  milestone?: { title: string; goal?: { title: string } | null } | null;
  application?: { program: { name: string } } | null;
  prepModule?: { title: string } | null;
  deadline?: { id: string; title: string } | null;
};

export function TaskCard({
  task,
  canMutate,
}: {
  task: TaskCardData;
  canMutate: boolean;
}) {
  const router = useRouter();

  async function updateStatus(status: TaskStatus) {
    await fetch(`/api/internal/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    router.refresh();
  }

  async function remove() {
    if (!window.confirm("Hapus tugas ini?")) return;
    await fetch(`/api/internal/tasks/${task.id}`, { method: "DELETE" });
    router.refresh();
  }

  return (
    <Card data-testid="task-card">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">{task.title}</h2>
          <p className="mt-1 text-sm text-slate-600">{task.description ?? "—"}</p>
          <p className="mt-2 text-xs text-slate-500">
            Jatuh tempo: {formatDateWib(task.dueDate)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} />
        </div>
      </div>
      <p className="mt-3 text-xs text-slate-500">
        {task.milestone
          ? `Milestone: ${task.milestone.goal?.title ?? ""} · ${task.milestone.title}`
          : "Tanpa milestone"}
        {task.application ? ` · Aplikasi: ${task.application.program.name}` : ""}
        {task.prepModule ? ` · Prep: ${task.prepModule.title}` : ""}
        {task.deadline ? ` · Deadline: ${task.deadline.title}` : ""}
      </p>
      {canMutate ? (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <label className="text-xs text-slate-600">
            Ubah status
            <select
              className="ml-2 h-9 rounded-lg border border-slate-300 bg-white px-2 text-sm"
              value={task.status}
              onChange={(event) => updateStatus(event.target.value as TaskStatus)}
            >
              {TASK_STATUSES.map((status) => (
                <option key={status} value={status}>
                  {TASK_STATUS_LABELS[status]}
                </option>
              ))}
            </select>
          </label>
          <Button variant="danger" onClick={remove}>
            Hapus
          </Button>
        </div>
      ) : null}
    </Card>
  );
}
