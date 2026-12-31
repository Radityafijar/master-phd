import type { DocumentStatus } from "@prisma/client";
import { DOCUMENT_STATUSES } from "@/lib/document-meta";

const LABELS: Record<DocumentStatus, string> = {
  NOT_STARTED: "Not Started",
  IN_PROGRESS: "In Progress",
  DRAFT_READY: "Draft Ready",
  SUBMITTED: "Submitted",
  VERIFIED: "Verified",
};

export function StatusWorkflow({ status }: { status: DocumentStatus }) {
  const current = DOCUMENT_STATUSES.indexOf(status);
  return (
    <p className="mt-2 text-xs text-slate-600" data-testid="status-workflow">
      {DOCUMENT_STATUSES.map((item, index) => {
        const mark = index < current ? "✓" : index === current ? "●" : "○";
        return (
          <span key={item}>
            {index > 0 ? " → " : ""}
            {mark} {LABELS[item]}
          </span>
        );
      })}
    </p>
  );
}
