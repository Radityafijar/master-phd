import { prisma } from "@/lib/db";

export type ScholarshipFilters = {
  fundingPriority?: string;
};

export function parseScholarshipFilters(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
): ScholarshipFilters {
  const value =
    input instanceof URLSearchParams
      ? input.get("fundingPriority")
      : Array.isArray(input.fundingPriority)
        ? input.fundingPriority[0]
        : input.fundingPriority;

  return { fundingPriority: value || undefined };
}

export async function listScholarships(filters: ScholarshipFilters = {}) {
  const priorities = filters.fundingPriority
    ?.split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isFinite(value));

  return prisma.scholarship.findMany({
    where: priorities?.length ? { fundingPriority: { in: priorities } } : undefined,
    include: {
      university: true,
      programs: true,
    },
    orderBy: [{ fundingPriority: "asc" }, { name: "asc" }],
  });
}

export async function getScholarshipById(id: string) {
  return prisma.scholarship.findFirst({
    where: { OR: [{ id }, { externalKey: id }] },
    include: {
      university: true,
      programs: { include: { program: { include: { university: true } } } },
      deadlines: { orderBy: { date: "asc" } },
    },
  });
}
