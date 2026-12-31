import Link from "next/link";
import type { Priority } from "@prisma/client";
import { cn } from "@/lib/utils";

const PRIORITY_BAR: Record<Priority, string> = {
  P1: "bg-rose-500",
  P2: "bg-orange-500",
  P3: "bg-indigo-500",
  P4: "bg-slate-400",
};

export function TaskBar({
  id,
  title,
  priority,
  leftPct,
  widthPct,
}: {
  id: string;
  title: string;
  priority: Priority;
  leftPct: number;
  widthPct: number;
}) {
  return (
    <Link
      href={`/tasks/${id}`}
      data-testid="gantt-bar"
      data-task-id={id}
      className={cn(
        "absolute top-1 flex h-7 items-center overflow-hidden rounded-md px-2 text-xs font-semibold text-white",
        PRIORITY_BAR[priority],
      )}
      style={{ left: `${leftPct}%`, width: `${Math.max(widthPct, 1.5)}%` }}
      title={title}
    >
      <span className="truncate">{title}</span>
    </Link>
  );
}
