import type { PrepType } from "@prisma/client";
import { fromDbPrepType, type PrepModuleType } from "@/lib/prep-meta";

export const FOCUS_OPTIONS: Record<PrepModuleType | "OTHER", string[]> = {
  IELTS: ["Reading", "Writing", "Listening", "Speaking", "Vocabulary", "General"],
  TOEFL: ["Reading", "Listening", "Speaking", "Writing", "General"],
  GRE: ["Verbal", "Quant", "AWA", "Vocabulary", "General"],
  SOP: ["Drafting", "Revision", "Review", "General"],
  RESEARCH_PROPOSAL: ["Drafting", "Revision", "Review", "General"],
  LOR_COORDINATION: ["Outreach", "Follow-up", "Documents", "General"],
  SUPERVISOR_OUTREACH: ["Research", "Email", "Follow-up", "General"],
  LPDP: ["Essay", "Interview", "Documents", "General"],
  OTHER: ["General"],
};

export function focusOptionsForType(type: PrepType | PrepModuleType | string): string[] {
  if (type === "LOR" || type === "LOR_COORDINATION") {
    return FOCUS_OPTIONS.LOR_COORDINATION;
  }
  const mapped = fromDbPrepType(type as PrepType);
  return FOCUS_OPTIONS[mapped] ?? FOCUS_OPTIONS.OTHER;
}

export function isValidFocus(type: PrepType | string, focus: string | null | undefined): boolean {
  if (!focus) {
    return true;
  }
  return focusOptionsForType(type).includes(focus);
}
