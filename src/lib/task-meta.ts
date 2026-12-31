import type { Priority, TaskStatus } from "@prisma/client";

export const TASK_STATUSES: TaskStatus[] = [
  "BACKLOG",
  "TODO",
  "IN_PROGRESS",
  "BLOCKED",
  "REVIEW",
  "DONE",
];

export const TASK_PRIORITIES: Priority[] = ["P1", "P2", "P3", "P4"];

export const TASK_STATUS_LABELS: Record<TaskStatus, string> = {
  BACKLOG: "Backlog",
  TODO: "To Do",
  IN_PROGRESS: "In Progress",
  BLOCKED: "Blocked",
  REVIEW: "Review",
  DONE: "Done",
};

export const TASK_PRIORITY_LABELS: Record<Priority, string> = {
  P1: "Kritis",
  P2: "Tinggi",
  P3: "Sedang",
  P4: "Rendah",
};

export function isTaskStatus(value: string): value is TaskStatus {
  return TASK_STATUSES.includes(value as TaskStatus);
}

export function isTaskPriority(value: string): value is Priority {
  return TASK_PRIORITIES.includes(value as Priority);
}

export function parseStatusFilter(value: string | null): TaskStatus[] | undefined {
  if (!value) {
    return undefined;
  }
  const statuses = value
    .split(",")
    .map((item) => item.trim())
    .filter(isTaskStatus);
  return statuses.length > 0 ? statuses : undefined;
}
