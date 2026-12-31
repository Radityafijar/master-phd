"use client";

import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import type { TaskStatus } from "@prisma/client";
import { KanbanCard, type KanbanTask } from "@/components/kanban/kanban-card";
import { cn } from "@/lib/utils";

export function KanbanColumn({
  status,
  label,
  tasks,
  canDrag,
  onCreate,
}: {
  status: TaskStatus;
  label: string;
  tasks: KanbanTask[];
  canDrag: boolean;
  onCreate?: (status: TaskStatus) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: status });

  return (
    <div
      ref={setNodeRef}
      data-testid={`kanban-column-${status}`}
      className={cn(
        "min-w-[180px] rounded-xl border border-slate-200 bg-white p-3",
        isOver && "border-indigo-300 bg-indigo-50/40",
      )}
    >
      <h2 className="text-xs font-semibold text-slate-700">
        {label} ({tasks.length})
      </h2>
      <SortableContext items={tasks.map((task) => task.id)} strategy={verticalListSortingStrategy}>
        <ul className="mt-3 min-h-16 space-y-2">
          {tasks.map((task) => (
            <KanbanCard key={task.id} task={task} canDrag={canDrag} />
          ))}
        </ul>
      </SortableContext>
      {canDrag && onCreate ? (
        <button
          type="button"
          className="mt-3 w-full rounded-lg border border-dashed border-slate-300 px-2 py-1.5 text-xs font-semibold text-slate-600 hover:border-indigo-300 hover:text-indigo-700"
          onClick={() => onCreate(status)}
        >
          + Tambah
        </button>
      ) : null}
    </div>
  );
}
