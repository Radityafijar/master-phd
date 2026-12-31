import type { DocumentStatus } from "@prisma/client";
import { DOCUMENT_STATUSES } from "@/lib/document-meta";

export const DOCUMENT_STATUS_TONES: Record<
  DocumentStatus,
  "gray" | "blue" | "yellow" | "violet" | "green"
> = {
  NOT_STARTED: "gray",
  IN_PROGRESS: "blue",
  DRAFT_READY: "yellow",
  SUBMITTED: "violet",
  VERIFIED: "green",
};

export function previousDocumentStatus(status: DocumentStatus): DocumentStatus | null {
  const index = DOCUMENT_STATUSES.indexOf(status);
  return index > 0 ? DOCUMENT_STATUSES[index - 1] : null;
}

export function nextDocumentStatus(status: DocumentStatus): DocumentStatus | null {
  const index = DOCUMENT_STATUSES.indexOf(status);
  return index >= 0 && index < DOCUMENT_STATUSES.length - 1
    ? DOCUMENT_STATUSES[index + 1]
    : null;
}

export function categoryCompleteCount(
  documents: Array<{ status: DocumentStatus }>,
): number {
  return documents.filter(
    (document) => document.status === "SUBMITTED" || document.status === "VERIFIED",
  ).length;
}

export function categoryProgressLabel(complete: number, total: number): string {
  const percent = total === 0 ? 0 : Math.round((complete / total) * 100);
  return `${complete}/${total} complete (${percent}%)`;
}

export function isDocumentOverdue(
  targetDate: string | Date | null | undefined,
  status: DocumentStatus,
  now = new Date(),
): boolean {
  if (!targetDate || status === "VERIFIED") {
    return false;
  }
  const due = typeof targetDate === "string" ? new Date(targetDate) : targetDate;
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const dueDay = Date.UTC(due.getUTCFullYear(), due.getUTCMonth(), due.getUTCDate());
  return dueDay < today;
}
