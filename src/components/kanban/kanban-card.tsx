"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import type { Priority, TaskStatus } from "@prisma/client";
import { PriorityBadge } from "@/components/tasks/priority-badge";
import { formatDateWib } from "@/lib/dates";
import { isOverdue } from "@/lib/kanban";
import { cn } from "@/lib/utils";

export type KanbanTask = {
  id: string;
  title: string;
  status: TaskStatus;
  priority: Priority;
  dueDate: string | Date | null;
  position: number;
};

export function KanbanCard({
  task,
  canDrag,
}: {
  task: KanbanTask;
  canDrag: boolean;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: task.id, disabled: !canDrag });
  const overdue = isOverdue(task.dueDate, task.status);

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      data-testid="kanban-card"
      data-task-id={task.id}
      data-status={task.status}
      className={cn(
        "rounded-lg border border-slate-100 bg-slate-50 p-2 text-sm",
        isDragging && "opacity-60",
      )}
    >
      <div className="flex items-start gap-2">
        {canDrag ? (
          <button
            type="button"
            className="mt-0.5 cursor-grab touch-none text-slate-400"
            data-testid="drag-handle"
            aria-label={`Geser ${task.title}`}
            {...attributes}
            {...listeners}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        ) : null}
        <div className="min-w-0 flex-1">
          <p className="font-medium text-slate-900">{task.title}</p>
          <div className="mt-2">
            <PriorityBadge priority={task.priority} />
          </div>
          <p className={cn("mt-1 text-xs", overdue ? "font-semibold text-rose-600" : "text-slate-500")}>
            {formatDateWib(task.dueDate)}
          </p>
        </div>
      </div>
    </li>
  );
}
