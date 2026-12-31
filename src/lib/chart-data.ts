import { parseTargetScore } from "@/lib/score-validation";

export type ChartPoint = {
  date: string;
  overall: number | null;
  sections: Record<string, number>;
};

export type MockTestLike = {
  takenAt: Date | string;
  overall: number | null;
  sectionScores: unknown;
};

function asSections(value: unknown): Record<string, number> {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return {};
  }
  const result: Record<string, number> = {};
  for (const [key, raw] of Object.entries(value as Record<string, unknown>)) {
    if (typeof raw === "number" && Number.isFinite(raw)) {
      result[key] = raw;
    }
  }
  return result;
}

export function toChartData(tests: MockTestLike[]): ChartPoint[] {
  return [...tests]
    .sort((a, b) => new Date(a.takenAt).getTime() - new Date(b.takenAt).getTime())
    .map((test) => ({
      date: new Date(test.takenAt).toISOString().slice(0, 10),
      overall: test.overall,
      sections: asSections(test.sectionScores),
    }));
}

export function lastNScores(tests: MockTestLike[], count: number): number[] {
  return [...tests]
    .sort((a, b) => new Date(b.takenAt).getTime() - new Date(a.takenAt).getTime())
    .slice(0, count)
    .reverse()
    .map((test) => test.overall)
    .filter((score): score is number => score != null);
}

export function currentVsTarget(
  latest: number | null | undefined,
  targetScore: string | null | undefined,
): { current: number | null; target: number | null } {
  return {
    current: latest ?? null,
    target: parseTargetScore(targetScore),
  };
}

export function yDomainForType(type: string): { min: number; max: number } {
  if (type === "GRE") {
    return { min: 130, max: 170 };
  }
  if (type === "TOEFL") {
    return { min: 0, max: 120 };
  }
  if (type === "IELTS") {
    return { min: 0, max: 9 };
  }
  return { min: 0, max: 9 };
}
