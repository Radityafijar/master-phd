import type { PrepType } from "@prisma/client";
import { fromDbPrepType } from "@/lib/prep-meta";

export type SectionScores = Record<string, number>;

export type ScoreValidationResult =
  | { ok: true; overall: number | null; sectionScores: SectionScores | null }
  | { ok: false; error: string };

function isNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

function asSections(value: unknown): SectionScores | null {
  if (value == null) {
    return null;
  }
  if (typeof value !== "object" || Array.isArray(value)) {
    return null;
  }
  const result: SectionScores = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (!isNumber(raw)) {
      return null;
    }
    result[key] = raw;
  }
  return result;
}

export function validateMockTestScores(input: {
  testType: PrepType | string;
  overall?: number | null;
  sectionScores?: unknown;
}): ScoreValidationResult {
  const type = fromDbPrepType(
    (input.testType === "LOR_COORDINATION" ? "LOR" : input.testType) as PrepType,
  );
  const sections = asSections(input.sectionScores);
  if (input.sectionScores != null && sections == null) {
    return { ok: false, error: "Section scores must be numbers" };
  }

  if (type === "IELTS") {
    if (input.overall != null && (input.overall < 0 || input.overall > 9)) {
      return { ok: false, error: "IELTS band score must be 0-9" };
    }
    for (const key of ["listening", "reading", "writing", "speaking"] as const) {
      const score = sections?.[key];
      if (score != null && (score < 0 || score > 9)) {
        return { ok: false, error: "IELTS band score must be 0-9" };
      }
    }
  }

  if (type === "GRE") {
    if (sections?.verbal != null && (sections.verbal < 130 || sections.verbal > 170)) {
      return { ok: false, error: "GRE Verbal score must be 130-170" };
    }
    if (sections?.quant != null && (sections.quant < 130 || sections.quant > 170)) {
      return { ok: false, error: "GRE Quant score must be 130-170" };
    }
    if (sections?.awa != null && (sections.awa < 0 || sections.awa > 6)) {
      return { ok: false, error: "GRE AWA score must be 0-6" };
    }
  }

  if (type === "TOEFL") {
    if (input.overall != null && (input.overall < 0 || input.overall > 120)) {
      return { ok: false, error: "TOEFL overall score must be 0-120" };
    }
    for (const key of ["reading", "listening", "speaking", "writing"] as const) {
      const score = sections?.[key];
      if (score != null && (score < 0 || score > 30)) {
        return { ok: false, error: "TOEFL section score must be 0-30" };
      }
    }
  }

  return {
    ok: true,
    overall: input.overall ?? null,
    sectionScores: sections,
  };
}

export function parseTargetScore(value: string | null | undefined): number | null {
  if (!value) {
    return null;
  }
  const match = value.match(/(\d+(?:\.\d+)?)/);
  if (!match) {
    return null;
  }
  const parsed = Number(match[1]);
  return Number.isFinite(parsed) ? parsed : null;
}
