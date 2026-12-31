import type { DocumentStatus } from "@prisma/client";

export const DOCUMENT_CATEGORIES = [
  "SOP",
  "CV",
  "LOR",
  "TRANSCRIPT",
  "PASSPORT",
  "RESEARCH_PROPOSAL",
  "LANGUAGE_CERT",
  "OTHER",
] as const;

export type DocumentCategory = (typeof DOCUMENT_CATEGORIES)[number];

export const DOCUMENT_STATUSES: DocumentStatus[] = [
  "NOT_STARTED",
  "IN_PROGRESS",
  "DRAFT_READY",
  "SUBMITTED",
  "VERIFIED",
];

export const DOCUMENT_CATEGORY_LABELS: Record<DocumentCategory, string> = {
  SOP: "SOP (Statement of Purpose)",
  CV: "CV (Curriculum Vitae)",
  LOR: "LoR (Letter of Recommendation)",
  TRANSCRIPT: "Transkrip",
  PASSPORT: "Paspor",
  RESEARCH_PROPOSAL: "Proposal riset",
  LANGUAGE_CERT: "Sertifikat bahasa",
  OTHER: "Lainnya",
};

export const DOCUMENT_STATUS_LABELS: Record<DocumentStatus, string> = {
  NOT_STARTED: "Belum mulai",
  IN_PROGRESS: "Berjalan",
  DRAFT_READY: "Draf siap",
  SUBMITTED: "Terkirim",
  VERIFIED: "Terverifikasi",
};

export function isDocumentCategory(value: string): value is DocumentCategory {
  return DOCUMENT_CATEGORIES.includes(value as DocumentCategory);
}

export function isDocumentStatus(value: string): value is DocumentStatus {
  return DOCUMENT_STATUSES.includes(value as DocumentStatus);
}

export function documentProgressLabel(verified: number, total: number): string {
  const percent = total === 0 ? 0 : Math.round((verified / total) * 100);
  return `${verified}/${total} documents complete (${percent}%)`;
}
