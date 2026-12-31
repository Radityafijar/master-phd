import type { TaskStatus } from "@prisma/client";
import { TASK_STATUSES, TASK_STATUS_LABELS } from "@/lib/task-meta";

export const KANBAN_COLUMNS: Array<{ status: TaskStatus; label: string }> =
  TASK_STATUSES.map((status) => ({
    status,
    label: TASK_STATUS_LABELS[status],
  }));

export function isTaskStatusColumn(value: string): value is TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus);
}

export function positionsForOrder(ids: string[]): Array<{ id: string; position: number }> {
  return ids.map((id, index) => ({ id, position: index }));
}

export function moveId(
  columns: Record<string, string[]>,
  taskId: string,
  fromStatus: string,
  toStatus: string,
  toIndex: number,
): Record<string, string[]> {
  const next: Record<string, string[]> = {};
  for (const [status, ids] of Object.entries(columns)) {
    next[status] = ids.filter((id) => id !== taskId);
  }
  const destination = [...(next[toStatus] ?? [])];
  const clamped = Math.max(0, Math.min(toIndex, destination.length));
  destination.splice(clamped, 0, taskId);
  next[toStatus] = destination;
  if (fromStatus !== toStatus && !next[fromStatus]) {
    next[fromStatus] = [];
  }
  return next;
}

export function columnIdsByStatus<T extends { id: string; status: string; position: number }>(
  tasks: T[],
  statuses: string[],
): Record<string, string[]> {
  const grouped: Record<string, string[]> = {};
  for (const status of statuses) {
    grouped[status] = tasks
      .filter((task) => task.status === status)
      .sort((a, b) => a.position - b.position || a.id.localeCompare(b.id))
      .map((task) => task.id);
  }
  return grouped;
}

export function isOverdue(
  dueDate: string | Date | null | undefined,
  status: string,
  now = new Date(),
): boolean {
  if (!dueDate || status === "DONE") {
    return false;
  }
  const due = typeof dueDate === "string" ? new Date(dueDate) : dueDate;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dueDay = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  return dueDay < today;
}
