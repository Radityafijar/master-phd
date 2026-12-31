import type { Confidence, WindowTag } from "@prisma/client";
import { prisma } from "@/lib/db";

export type DeadlineFilters = {
  windowTag?: string;
  confidence?: string;
  officialOnly?: boolean;
};

export function parseDeadlineFilters(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
): DeadlineFilters {
  const get = (key: string) => {
    if (input instanceof URLSearchParams) {
      return input.get(key) ?? undefined;
    }
    const value = input[key];
    return Array.isArray(value) ? value[0] : value;
  };

  return {
    windowTag: get("windowTag") || undefined,
    confidence: get("confidence") || undefined,
    officialOnly: get("officialOnly") === "true",
  };
}

export async function listDeadlines(filters: DeadlineFilters = {}) {
  return prisma.deadline.findMany({
    where: {
      windowTag: filters.windowTag ? (filters.windowTag as WindowTag) : undefined,
      confidence: filters.officialOnly
        ? "HIGH_OFFICIAL"
        : filters.confidence
          ? (filters.confidence as Confidence)
          : undefined,
    },
    include: {
      program: { include: { university: true } },
      scholarship: true,
      university: true,
    },
    orderBy: { date: "asc" },
  });
}
