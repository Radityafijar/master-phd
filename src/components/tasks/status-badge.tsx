import type { TaskStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { TASK_STATUS_LABELS } from "@/lib/task-meta";

export function StatusBadge({ status }: { status: TaskStatus }) {
  return (
    <Badge
      tone={status === "DONE" ? "green" : status === "BLOCKED" ? "red" : "indigo"}
      data-testid="status-badge"
    >
      {TASK_STATUS_LABELS[status]}
    </Badge>
  );
}
