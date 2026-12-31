import type { OutreachStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { OUTREACH_LABELS, outreachTone } from "@/lib/outreach-workflow";

export function OutreachStatusBadge({ status }: { status: OutreachStatus }) {
  const tone = outreachTone(status);
  const darkGreen = status === "INTERVIEW_SCHEDULED";
  return (
    <Badge
      tone={tone}
      data-testid="outreach-status-badge"
      data-status={status}
      className={darkGreen ? "border-emerald-700 bg-emerald-700 text-white" : undefined}
    >
      {OUTREACH_LABELS[status]}
    </Badge>
  );
}
