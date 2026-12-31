import type { ApplicationStage } from "@prisma/client";

export const APPLICATION_STAGES: ApplicationStage[] = [
  "RESEARCHING",
  "SHORTLISTED",
  "PREPARING",
  "READY_TO_SUBMIT",
  "SUBMITTED",
  "INTERVIEW",
  "OFFER",
  "WAITLISTED",
  "REJECTED",
  "ACCEPTED",
  "DECLINED",
  "WITHDRAWN",
];

export const TERMINAL_STAGES: ApplicationStage[] = [
  "REJECTED",
  "ACCEPTED",
  "DECLINED",
  "WITHDRAWN",
];

const TRANSITIONS: Record<ApplicationStage, ApplicationStage[]> = {
  RESEARCHING: ["SHORTLISTED", "WITHDRAWN"],
  SHORTLISTED: ["PREPARING", "WITHDRAWN"],
  PREPARING: ["READY_TO_SUBMIT", "WITHDRAWN"],
  READY_TO_SUBMIT: ["SUBMITTED", "WITHDRAWN"],
  SUBMITTED: ["INTERVIEW", "WITHDRAWN"],
  INTERVIEW: ["OFFER", "WAITLISTED", "REJECTED", "WITHDRAWN"],
  OFFER: ["ACCEPTED", "DECLINED", "WITHDRAWN"],
  WAITLISTED: ["OFFER", "REJECTED", "WITHDRAWN"],
  REJECTED: [],
  ACCEPTED: [],
  DECLINED: [],
  WITHDRAWN: [],
};

export const STAGE_LABELS: Record<ApplicationStage, string> = {
  RESEARCHING: "Riset",
  SHORTLISTED: "Shortlist",
  PREPARING: "Persiapan",
  READY_TO_SUBMIT: "Siap kirim",
  SUBMITTED: "Terkirim",
  INTERVIEW: "Wawancara",
  OFFER: "Offer",
  WAITLISTED: "Waitlist",
  REJECTED: "Ditolak",
  ACCEPTED: "Diterima",
  DECLINED: "Tawaran ditolak",
  WITHDRAWN: "Ditarik",
};

export function isTerminalStage(stage: ApplicationStage): boolean {
  return TERMINAL_STAGES.includes(stage);
}

export function allowedNextStages(stage: ApplicationStage): ApplicationStage[] {
  return TRANSITIONS[stage];
}

export function canTransition(
  from: ApplicationStage,
  to: ApplicationStage,
): boolean {
  return TRANSITIONS[from].includes(to);
}

export function stageChangeError(
  from: ApplicationStage,
  to: ApplicationStage,
): string | null {
  if (from === to) {
    return null;
  }
  if (isTerminalStage(from)) {
    return "Cannot change stage from terminal state";
  }
  if (!canTransition(from, to)) {
    return "Invalid stage transition";
  }
  return null;
}
