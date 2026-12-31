import type { PrepType } from "@prisma/client";

export const PREP_MODULE_TYPES = [
  "IELTS",
  "TOEFL",
  "GRE",
  "SOP",
  "RESEARCH_PROPOSAL",
  "LOR_COORDINATION",
  "SUPERVISOR_OUTREACH",
  "LPDP",
] as const;

export type PrepModuleType = (typeof PREP_MODULE_TYPES)[number];

export const PREP_MODULE_STATUSES = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "COMPLETED",
  "PAUSED",
] as const;

export type PrepModuleStatus = (typeof PREP_MODULE_STATUSES)[number];

export const PREP_TYPE_LABELS: Record<PrepModuleType, string> = {
  IELTS: "IELTS",
  TOEFL: "TOEFL",
  GRE: "GRE",
  SOP: "SOP (Statement of Purpose)",
  RESEARCH_PROPOSAL: "Research Proposal",
  LOR_COORDINATION: "Koordinasi LoR",
  SUPERVISOR_OUTREACH: "Outreach Supervisor",
  LPDP: "LPDP",
};

export function toDbPrepType(type: string): PrepType | null {
  if (type === "LOR_COORDINATION" || type === "LOR") {
    return "LOR";
  }
  if (
    type === "IELTS" ||
    type === "TOEFL" ||
    type === "GRE" ||
    type === "SOP" ||
    type === "RESEARCH_PROPOSAL" ||
    type === "SUPERVISOR_OUTREACH" ||
    type === "LPDP" ||
    type === "OTHER"
  ) {
    return type;
  }
  return null;
}

export function fromDbPrepType(type: PrepType): PrepModuleType | "OTHER" {
  if (type === "LOR") {
    return "LOR_COORDINATION";
  }
  if (type === "OTHER") {
    return "OTHER";
  }
  return type;
}

export function normalizePrepStatus(status: string | null | undefined): string {
  if (!status) {
    return "IN_PROGRESS";
  }
  const upper = status.toUpperCase().replace(/-/g, "_");
  if (upper === "IN_PROGRESS" || status === "in_progress") {
    return "IN_PROGRESS";
  }
  if (upper === "NOT_STARTED" || status === "not_started") {
    return "NOT_STARTED";
  }
  if (upper === "COMPLETED" || status === "completed") {
    return "COMPLETED";
  }
  if (upper === "PAUSED" || status === "paused") {
    return "PAUSED";
  }
  return status;
}

export function formatChecklistProgress(done: number, total: number): string {
  const percent = total === 0 ? 0 : Math.floor((done / total) * 100);
  return `${done}/${total} (${percent}%)`;
}

export function checklistProgressValue(
  items: Array<{ done: boolean }>,
): { done: number; total: number; percent: number; label: string } {
  const total = items.length;
  const done = items.filter((item) => item.done).length;
  const percent = total === 0 ? 0 : Math.floor((done / total) * 100);
  return { done, total, percent, label: formatChecklistProgress(done, total) };
}
