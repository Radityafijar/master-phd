"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Priority, TaskStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { PriorityBadge } from "@/components/tasks/priority-badge";
import { StatusBadge } from "@/components/tasks/status-badge";
import type { TaskFormOptions } from "@/components/tasks/task-form";
import { toDateInputValue } from "@/lib/dates";
import { deadlineBadgeLabel, dayBefore } from "@/lib/deadline-link";
import { formatDateWib } from "@/lib/dates";
import { TASK_STATUSES, TASK_STATUS_LABELS } from "@/lib/task-meta";

export type TaskCardData = {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: Priority;
  startDate?: string | Date | null;
  dueDate: string | Date | null;
  milestoneId?: string | null;
  applicationId?: string | null;
  prepModuleId?: string | null;
  milestone?: { title: string; goal?: { title: string } | null } | null;
  application?: { program: { name: string } } | null;
  prepModule?: { title: string } | null;
  deadline?: {
    id: string;
    title: string;
    date?: string | Date | null;
    program?: { name: string } | null;
  } | null;
  dependsOn?: Array<{ dependsOn: { id: string; title: string; status: string } }>;
};

export function TaskCard({
  task,
  canMutate,
  options,
}: {
  task: TaskCardData;
  canMutate: boolean;
  options?: TaskFormOptions;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [deadlineId, setDeadlineId] = useState(task.deadline?.id ?? "");
  const [dueDate, setDueDate] = useState(toDateInputValue(task.dueDate));
  const [dependsOnId, setDependsOnId] = useState(task.dependsOn?.[0]?.dependsOn.id ?? "");
  const [error, setError] = useState<string | null>(null);
  const blockers = (task.dependsOn ?? [])
    .map((item) => item.dependsOn)
    .filter((item) => item.status !== "DONE");
  const selectedDeadline = options?.deadlines.find((item) => item.id === deadlineId);
  const suggestedDue = selectedDeadline && !dueDate ? dayBefore(selectedDeadline.date) : null;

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

  async function saveEdit() {
    setError(null);
    const response = await fetch(`/api/internal/tasks/${task.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        deadlineId: deadlineId || null,
        dueDate: dueDate || null,
      }),
    });
    if (!response.ok) {
      setError("Gagal menyimpan tugas");
      return;
    }
    const currentDeps = task.dependsOn?.map((item) => item.dependsOn.id) ?? [];
    for (const id of currentDeps) {
      if (id !== dependsOnId) {
        await fetch(`/api/internal/tasks/${task.id}/dependencies/${id}`, {
          method: "DELETE",
        });
      }
    }
    if (dependsOnId && !currentDeps.includes(dependsOnId)) {
      const dep = await fetch(`/api/internal/tasks/${task.id}/dependencies`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ dependsOnId }),
      });
      if (!dep.ok) {
        const payload = (await dep.json().catch(() => null)) as { error?: string } | null;
        setError(payload?.error ?? "Gagal menambah dependensi");
        return;
      }
    }
    setEditing(false);
    router.refresh();
  }

  return (
    <Card data-testid="task-card" id={task.id}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-semibold text-slate-900">
            <Link href={`/tasks/${task.id}`} className="hover:underline">
              {task.title}
            </Link>
          </h2>
          <p className="mt-1 text-sm text-slate-600">{task.description ?? "—"}</p>
          <p className="mt-2 text-xs text-slate-500">
            Jatuh tempo: {formatDateWib(task.dueDate)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <PriorityBadge priority={task.priority} />
          <StatusBadge status={task.status} />
          {task.deadline?.date ? (
            <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs">
              {deadlineBadgeLabel(
                task.deadline.title,
                task.deadline.date,
                task.deadline.program?.name,
              )}
            </span>
          ) : null}
        </div>
      </div>
      {blockers.length > 0 ? (
        <p className="mt-2 text-sm font-medium text-rose-700" data-testid="blocked-by">
          Blocked by: {blockers.map((item) => item.title).join(", ")}
        </p>
      ) : null}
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
          <Button variant="secondary" onClick={() => setEditing((value) => !value)}>
            Edit
          </Button>
          <Button variant="danger" onClick={remove}>
            Hapus
          </Button>
        </div>
      ) : null}
      {editing && options ? (
        <div className="mt-3 space-y-3 rounded-lg border border-slate-200 p-3">
          <label className="block text-sm">
            Deadline
            <select
              aria-label="Deadline tugas"
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              value={deadlineId}
              onChange={(event) => setDeadlineId(event.target.value)}
            >
              <option value="">Tidak ditautkan</option>
              {options.deadlines.map((item) => (
                <option
                  key={item.id}
                  value={item.id}
                  style={item.past ? { color: "#94a3b8" } : undefined}
                >
                  {item.title}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm">
            Jatuh tempo
            <input
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 px-3 text-sm"
              type="date"
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
          </label>
          {suggestedDue ? (
            <button
              type="button"
              className="text-sm font-medium text-indigo-700 hover:underline"
              onClick={() => setDueDate(suggestedDue)}
            >
              Set due date to {suggestedDue} (day before deadline)?
            </button>
          ) : null}
          <label className="block text-sm">
            Bergantung pada
            <select
              className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
              value={dependsOnId}
              onChange={(event) => setDependsOnId(event.target.value)}
            >
              <option value="">Tidak ada</option>
              {(options.tasks ?? [])
                .filter((item) => item.id !== task.id)
                .map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.title}
                  </option>
                ))}
            </select>
          </label>
          {error ? <p className="text-sm text-rose-600">{error}</p> : null}
          <Button onClick={saveEdit}>Simpan perubahan</Button>
        </div>
      ) : null}
    </Card>
  );
}
