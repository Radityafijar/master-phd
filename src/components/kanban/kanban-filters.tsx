"use client";

import { useRouter } from "next/navigation";
import type { Priority } from "@prisma/client";
import { Button } from "@/components/ui/button";
import type { KanbanFilterState } from "@/lib/kanban-filters";
import { kanbanFiltersActive } from "@/lib/kanban-filters";
import { TASK_PRIORITIES } from "@/lib/task-meta";

function boardUrl(filters: KanbanFilterState): string {
  const params = new URLSearchParams();
  if (filters.goal) params.set("goal", filters.goal);
  if (filters.application) params.set("application", filters.application);
  if (filters.prep) params.set("prep", filters.prep);
  if (filters.priority.length) params.set("priority", filters.priority.join(","));
  const query = params.toString();
  return query ? `/tasks/board?${query}` : "/tasks/board";
}

export function KanbanFilters({
  filters,
  goals,
  applications,
  prepModules,
}: {
  filters: KanbanFilterState;
  goals: Array<{ id: string; title: string }>;
  applications: Array<{ id: string; label: string }>;
  prepModules: Array<{ id: string; title: string }>;
}) {
  const router = useRouter();

  function apply(next: KanbanFilterState) {
    router.push(boardUrl(next));
  }

  return (
    <div className="space-y-3 rounded-xl border border-slate-200 bg-white p-4" data-testid="kanban-filters">
      <div className="grid gap-3 md:grid-cols-3">
        <label className="block text-sm">
          Goal
          <select
            aria-label="Filter goal"
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={filters.goal}
            onChange={(event) => apply({ ...filters, goal: event.target.value })}
          >
            <option value="">Semua goal</option>
            {goals.map((goal) => (
              <option key={goal.id} value={goal.id}>
                {goal.title}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Aplikasi
          <select
            aria-label="Filter aplikasi"
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={filters.application}
            onChange={(event) => apply({ ...filters, application: event.target.value })}
          >
            <option value="">Semua aplikasi</option>
            {applications.map((item) => (
              <option key={item.id} value={item.id}>
                {item.label}
              </option>
            ))}
          </select>
        </label>
        <label className="block text-sm">
          Modul persiapan
          <select
            aria-label="Filter modul persiapan"
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm"
            value={filters.prep}
            onChange={(event) => apply({ ...filters, prep: event.target.value })}
          >
            <option value="">Semua modul</option>
            {prepModules.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <fieldset className="flex flex-wrap gap-3 text-sm">
        <legend className="text-sm font-medium text-slate-700">Prioritas</legend>
        {TASK_PRIORITIES.map((priority) => (
          <label key={priority} className="inline-flex items-center gap-1">
            <input
              type="checkbox"
              checked={filters.priority.includes(priority)}
              onChange={(event) => {
                const next = event.target.checked
                  ? [...filters.priority, priority]
                  : filters.priority.filter((item) => item !== priority);
                apply({ ...filters, priority: next as Priority[] });
              }}
            />
            {priority}
          </label>
        ))}
      </fieldset>
      {kanbanFiltersActive(filters) ? (
        <Button variant="secondary" onClick={() => router.push("/tasks/board")}>
          Clear filters
        </Button>
      ) : null}
    </div>
  );
}
