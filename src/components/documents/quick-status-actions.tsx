"use client";

import type { DocumentStatus } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { nextDocumentStatus, previousDocumentStatus } from "@/lib/document-workflow";

const ACTION_LABELS: Record<DocumentStatus, string> = {
  NOT_STARTED: "Not Started",
  IN_PROGRESS: "In Progress",
  DRAFT_READY: "Draft Ready",
  SUBMITTED: "Submitted",
  VERIFIED: "Verified",
};

export function QuickStatusActions({
  status,
  onChange,
}: {
  status: DocumentStatus;
  onChange: (status: DocumentStatus) => void;
}) {
  const next = nextDocumentStatus(status);
  const previous = previousDocumentStatus(status);
  if (!next && !previous) {
    return null;
  }

  return (
    <div className="mt-3 flex flex-wrap gap-2">
      {status === "DRAFT_READY" ? (
        <>
          <Button onClick={() => onChange("SUBMITTED")}>Mark Submitted</Button>
          <Button variant="secondary" onClick={() => onChange("IN_PROGRESS")}>
            Back to In Progress
          </Button>
        </>
      ) : (
        <>
          {next ? (
            <Button onClick={() => onChange(next)}>
              {next === "SUBMITTED" ? "Mark Submitted" : `Mark ${ACTION_LABELS[next]}`}
            </Button>
          ) : null}
          {previous ? (
            <Button variant="secondary" onClick={() => onChange(previous)}>
              {previous === "IN_PROGRESS"
                ? "Back to In Progress"
                : `Back to ${ACTION_LABELS[previous]}`}
            </Button>
          ) : null}
        </>
      )}
    </div>
  );
}
