import type { Priority } from "@prisma/client";
import { isTaskPriority } from "@/lib/task-meta";

export type KanbanFilterState = {
  goal: string;
  application: string;
  prep: string;
  priority: Priority[];
};

export type FilterableKanbanTask = {
  priority: Priority;
  goalId: string | null;
  applicationId: string | null;
  prepModuleId: string | null;
};

function first(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0] ?? "";
  }
  return value ?? "";
}

export function parseKanbanFilters(
  params: Record<string, string | string[] | undefined>,
): KanbanFilterState {
  const priority = first(params.priority)
    .split(",")
    .map((item) => item.trim())
    .filter(isTaskPriority);
  return {
    goal: first(params.goal),
    application: first(params.application),
    prep: first(params.prep),
    priority,
  };
}

export function kanbanFiltersActive(filters: KanbanFilterState): boolean {
  return Boolean(
    filters.goal || filters.application || filters.prep || filters.priority.length,
  );
}

export function taskMatchesKanbanFilters(
  task: FilterableKanbanTask,
  filters: KanbanFilterState,
): boolean {
  if (filters.goal && task.goalId !== filters.goal) {
    return false;
  }
  if (filters.application && task.applicationId !== filters.application) {
    return false;
  }
  if (filters.prep && task.prepModuleId !== filters.prep) {
    return false;
  }
  if (filters.priority.length > 0 && !filters.priority.includes(task.priority)) {
    return false;
  }
  return true;
}
