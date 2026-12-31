import type { Priority } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { TASK_PRIORITY_LABELS } from "@/lib/task-meta";

const TONES: Record<Priority, "red" | "orange" | "yellow" | "gray"> = {
  P1: "red",
  P2: "orange",
  P3: "yellow",
  P4: "gray",
};

export function PriorityBadge({ priority }: { priority: Priority }) {
  return (
    <Badge tone={TONES[priority]} data-priority={priority}>
      {priority} · {TASK_PRIORITY_LABELS[priority]}
    </Badge>
  );
}
