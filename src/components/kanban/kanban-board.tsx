"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import {
  DndContext,
  PointerSensor,
  TouchSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { preferCardThenColumn } from "@/lib/dnd";
import type { TaskStatus } from "@prisma/client";
import { KanbanColumn } from "@/components/kanban/kanban-column";
import type { KanbanTask } from "@/components/kanban/kanban-card";
import { TaskForm, type TaskFormOptions } from "@/components/tasks/task-form";
import { Button } from "@/components/ui/button";
import {
  KANBAN_COLUMNS,
  columnIdsByStatus,
  isTaskStatusColumn,
  moveId,
} from "@/lib/kanban";

function findStatus(tasks: KanbanTask[], id: string): TaskStatus | null {
  return tasks.find((task) => task.id === id)?.status ?? null;
}

export function KanbanBoard({
  initialTasks,
  options,
  canMutate,
}: {
  initialTasks: KanbanTask[];
  options: TaskFormOptions;
  canMutate: boolean;
}) {
  const router = useRouter();
  const [tasks, setTasks] = useState(initialTasks);
  const [createStatus, setCreateStatus] = useState<TaskStatus | null>(null);
  const [error, setError] = useState<string | null>(null);
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 250, tolerance: 8 } }),
  );

  const columns = useMemo(
    () =>
      KANBAN_COLUMNS.map((column) => ({
        ...column,
        tasks: tasks
          .filter((task) => task.status === column.status)
          .sort((a, b) => a.position - b.position || a.id.localeCompare(b.id)),
      })),
    [tasks],
  );

  async function persist(nextTasks: KanbanTask[], previous: KanbanTask[]) {
    const previousById = new Map(previous.map((task) => [task.id, task]));
    const items = nextTasks
      .filter((task) => {
        const before = previousById.get(task.id);
        return !before || before.status !== task.status || before.position !== task.position;
      })
      .map((task) => ({
        id: task.id,
        status: task.status,
        position: task.position,
      }));
    if (items.length === 0) {
      return;
    }
    const response = await fetch("/api/internal/tasks/reorder", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });
    if (!response.ok) {
      setTasks(previous);
      setError("Gagal memindahkan tugas. Kartu dikembalikan.");
      return;
    }
    setError(null);
    router.refresh();
  }

  function onDragEnd(event: DragEndEvent) {
    if (!canMutate) return;
    const activeId = String(event.active.id);
    const overId = event.over ? String(event.over.id) : null;
    if (!overId || activeId === overId) return;

    const fromStatus = findStatus(tasks, activeId);
    if (!fromStatus) return;
    const overTask = tasks.find((task) => task.id === overId);
    const toStatus = overTask?.status ?? (isTaskStatusColumn(overId) ? overId : null);
    if (!toStatus) return;

    const grouped = columnIdsByStatus(tasks, KANBAN_COLUMNS.map((column) => column.status));
    const destination = grouped[toStatus].filter((id) => id !== activeId);
    const toIndex = overTask
      ? Math.max(0, destination.indexOf(overTask.id))
      : destination.length;
    const nextGrouped = moveId(grouped, activeId, fromStatus, toStatus, toIndex);
    const previous = tasks;
    const nextTasks = tasks.map((task) => {
      const status = (KANBAN_COLUMNS.find((column) =>
        nextGrouped[column.status].includes(task.id),
      )?.status ?? task.status) as TaskStatus;
      const position = nextGrouped[status].indexOf(task.id);
      return { ...task, status, position };
    });
    setTasks(nextTasks);
    void persist(nextTasks, previous);
  }

  return (
    <div className="space-y-4">
      {error ? (
        <p className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm text-rose-700" role="alert">
          {error}
        </p>
      ) : null}
      <DndContext
        sensors={sensors}
        collisionDetection={preferCardThenColumn(KANBAN_COLUMNS.map((column) => column.status))}
        onDragEnd={onDragEnd}
      >
        <div className="grid gap-3 overflow-x-auto md:grid-cols-3 xl:grid-cols-6">
          {columns.map((column) => (
            <KanbanColumn
              key={column.status}
              status={column.status}
              label={column.label}
              tasks={column.tasks}
              canDrag={canMutate}
              onCreate={canMutate ? setCreateStatus : undefined}
            />
          ))}
        </div>
      </DndContext>
      {createStatus ? (
        <div className="fixed inset-0 z-40 flex items-start justify-center overflow-y-auto bg-slate-900/40 p-4">
          <div className="mt-10 w-full max-w-2xl rounded-xl bg-white p-4 shadow-lg">
            <TaskForm
              key={createStatus}
              options={options}
              defaultStatus={createStatus}
              onSuccess={() => setCreateStatus(null)}
            />
            <Button className="mt-3" variant="secondary" onClick={() => setCreateStatus(null)}>
              Batal
            </Button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
