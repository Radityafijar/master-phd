import type { DocumentStatus } from "@prisma/client";
import { Badge } from "@/components/ui/badge";
import { DOCUMENT_STATUS_TONES } from "@/lib/document-workflow";

const ENGLISH_STATUS: Record<DocumentStatus, string> = {
  NOT_STARTED: "Not Started",
  IN_PROGRESS: "In Progress",
  DRAFT_READY: "Draft Ready",
  SUBMITTED: "Submitted",
  VERIFIED: "Verified",
};

export function DocumentStatusBadge({ status }: { status: DocumentStatus }) {
  return (
    <Badge tone={DOCUMENT_STATUS_TONES[status]} data-testid="document-status-badge">
      {ENGLISH_STATUS[status]}
    </Badge>
  );
}
