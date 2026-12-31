import type { OutreachStatus } from "@prisma/client";

export const OUTREACH_STATUSES: OutreachStatus[] = [
  "NOT_CONTACTED",
  "EMAIL_SENT",
  "FOLLOW_UP_SENT",
  "REPLIED_POSITIVE",
  "INTERVIEW_SCHEDULED",
  "DECLINED",
];

export const VALID_TRANSITIONS: Record<OutreachStatus, OutreachStatus[]> = {
  NOT_CONTACTED: ["EMAIL_SENT"],
  EMAIL_SENT: ["FOLLOW_UP_SENT", "REPLIED_POSITIVE", "DECLINED"],
  FOLLOW_UP_SENT: ["REPLIED_POSITIVE", "DECLINED"],
  REPLIED_POSITIVE: ["INTERVIEW_SCHEDULED", "DECLINED"],
  INTERVIEW_SCHEDULED: [],
  DECLINED: [],
};

export const OUTREACH_LABELS: Record<OutreachStatus, string> = {
  NOT_CONTACTED: "Not Contacted",
  EMAIL_SENT: "Email Sent",
  FOLLOW_UP_SENT: "Follow-up Sent",
  REPLIED_POSITIVE: "Replied Positive",
  INTERVIEW_SCHEDULED: "Interview Scheduled",
  DECLINED: "Declined",
};

export const OUTREACH_ACTION_LABELS: Record<OutreachStatus, string> = {
  NOT_CONTACTED: "Tandai belum dihubungi",
  EMAIL_SENT: "Mark Email Sent",
  FOLLOW_UP_SENT: "Tandai follow-up terkirim",
  REPLIED_POSITIVE: "Tandai balasan positif",
  INTERVIEW_SCHEDULED: "Tandai wawancara dijadwalkan",
  DECLINED: "Tandai ditolak",
};

export function canTransition(from: OutreachStatus, to: OutreachStatus): boolean {
  if (from === to) {
    return true;
  }
  return VALID_TRANSITIONS[from].includes(to);
}

export function isContactedStatus(status: OutreachStatus): boolean {
  return status !== "NOT_CONTACTED";
}

export function shouldUpdateLastContact(to: OutreachStatus): boolean {
  return to === "EMAIL_SENT" || to === "FOLLOW_UP_SENT";
}

export function isFollowUpOverdue(
  status: OutreachStatus,
  lastContactAt: Date | string | null | undefined,
  now = new Date(),
): boolean {
  if (status !== "EMAIL_SENT" || !lastContactAt) {
    return false;
  }
  const contacted = typeof lastContactAt === "string" ? new Date(lastContactAt) : lastContactAt;
  return now.getTime() - contacted.getTime() > 14 * 24 * 60 * 60 * 1000;
}

export function outreachTone(
  status: OutreachStatus,
): "gray" | "blue" | "violet" | "green" | "red" {
  if (status === "EMAIL_SENT") return "blue";
  if (status === "FOLLOW_UP_SENT") return "violet";
  if (status === "REPLIED_POSITIVE" || status === "INTERVIEW_SCHEDULED") return "green";
  if (status === "DECLINED") return "red";
  return "gray";
}
