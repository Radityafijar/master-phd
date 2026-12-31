import type { Prisma, WindowTag } from "@prisma/client";
import { prisma } from "@/lib/db";
import { detectGreStatus, matchesGreFilter, type GreStatus } from "@/lib/gre-detection";

export type ProgramFilters = {
  country?: string;
  field?: string;
  level?: string;
  windowTag?: string;
  shortlistTier?: string;
  fundingPriority?: string;
  universityId?: string;
  gre?: string;
  showDeprioritized?: boolean;
  hideLpdpFallback?: boolean;
};

export type ProgramListItem = {
  id: string;
  externalKey: string;
  name: string;
  level: string;
  field: string;
  windowTag: WindowTag;
  shortlistTier: string;
  fundingPriority: number | null;
  greStatus?: GreStatus;
  university: {
    name: string;
    country: string;
  };
};

export function parseProgramFilters(
  input: URLSearchParams | Record<string, string | string[] | undefined>,
): ProgramFilters {
  const get = (key: string) => {
    if (input instanceof URLSearchParams) {
      return input.get(key) ?? undefined;
    }
    const value = input[key];
    return Array.isArray(value) ? value[0] : value;
  };

  return {
    country: get("country") || undefined,
    field: get("field") || undefined,
    level: get("level") || undefined,
    windowTag: get("windowTag") || undefined,
    shortlistTier: get("shortlistTier") || undefined,
    fundingPriority: get("fundingPriority") || undefined,
    universityId: get("universityId") || undefined,
    gre: get("gre") || undefined,
    showDeprioritized: get("showDeprioritized") === "true",
    hideLpdpFallback: get("hideLpdpFallback") === "true",
  };
}

export function matchesProgramFilters(
  program: ProgramListItem,
  filters: ProgramFilters,
): boolean {
  if (!filters.showDeprioritized && program.windowTag === "DEPRIORITIZED_EARLY_2027") {
    return false;
  }
  if (filters.hideLpdpFallback && (program.fundingPriority ?? 0) >= 5) {
    return false;
  }
  if (filters.country && program.university.country !== filters.country) {
    return false;
  }
  if (filters.field && program.field !== filters.field) {
    return false;
  }
  if (filters.level && program.level !== filters.level) {
    return false;
  }
  if (filters.windowTag && program.windowTag !== filters.windowTag) {
    return false;
  }
  if (filters.shortlistTier && program.shortlistTier !== filters.shortlistTier) {
    return false;
  }
  if (filters.fundingPriority) {
    const allowed = filters.fundingPriority
      .split(",")
      .map((value) => Number(value.trim()))
      .filter((value) => Number.isFinite(value));
    if (!allowed.includes(program.fundingPriority ?? -1)) {
      return false;
    }
  }
  if (!matchesGreFilter(program.greStatus ?? null, filters.gre)) {
    return false;
  }
  return true;
}

function toWhere(filters: ProgramFilters): Prisma.ProgramWhereInput {
  const where: Prisma.ProgramWhereInput = {};

  if (filters.windowTag) {
    where.windowTag = filters.windowTag as WindowTag;
  } else if (!filters.showDeprioritized) {
    where.windowTag = { not: "DEPRIORITIZED_EARLY_2027" };
  }
  if (filters.field) {
    where.field = filters.field;
  }
  if (filters.level) {
    where.level = filters.level;
  }
  if (filters.shortlistTier) {
    where.shortlistTier = filters.shortlistTier;
  }
  if (filters.country) {
    where.university = { country: filters.country };
  }
  if (filters.universityId) {
    where.universityId = filters.universityId;
  }
  const priorityValues = filters.fundingPriority
    ?.split(",")
    .map((value) => Number(value.trim()))
    .filter((value) => Number.isFinite(value));

  if (priorityValues?.length && filters.hideLpdpFallback) {
    where.fundingPriority = {
      in: priorityValues.filter((value) => value < 5),
    };
  } else if (priorityValues?.length) {
    where.fundingPriority = { in: priorityValues };
  } else if (filters.hideLpdpFallback) {
    where.OR = [{ fundingPriority: null }, { fundingPriority: { lt: 5 } }];
  }

  return where;
}

export async function listPrograms(filters: ProgramFilters = {}) {
  const programs = await prisma.program.findMany({
    where: toWhere(filters),
    include: { university: true, requirements: true },
    orderBy: [{ fundingPriority: "asc" }, { name: "asc" }],
  });

  return programs
    .map((program) => ({
      ...program,
      greStatus: detectGreStatus(program.requirements, program.greReq),
    }))
    .filter((program) => matchesProgramFilters(program, filters));
}

export async function getProgramById(id: string) {
  return prisma.program.findFirst({
    where: { OR: [{ id }, { externalKey: id }] },
    include: {
      university: true,
      requirements: { orderBy: { requirement: "asc" } },
      scholarships: { include: { scholarship: true } },
      deadlines: { orderBy: { date: "asc" } },
    },
  });
}

export async function getProgramsByIds(ids: string[]) {
  if (ids.length === 0) {
    return [];
  }

  const programs = await prisma.program.findMany({
    where: { OR: [{ id: { in: ids } }, { externalKey: { in: ids } }] },
    include: {
      university: true,
      requirements: true,
      scholarships: { include: { scholarship: true } },
    },
  });

  const byId = new Map(programs.map((program) => [program.id, program]));
  const byKey = new Map(programs.map((program) => [program.externalKey, program]));
  return ids
    .map((id) => byId.get(id) ?? byKey.get(id))
    .filter((program): program is NonNullable<typeof program> => Boolean(program));
}

export async function listProgramFilterOptions() {
  const programs = await prisma.program.findMany({
    include: { university: true },
  });

  const unique = (values: Array<string | null | undefined>) =>
    [...new Set(values.filter((value): value is string => Boolean(value)))].sort();

  return {
    countries: unique(programs.map((program) => program.university.country)),
    fields: unique(programs.map((program) => program.field)),
    levels: unique(programs.map((program) => program.level)),
    windowTags: unique(programs.map((program) => program.windowTag)),
    shortlistTiers: unique(programs.map((program) => program.shortlistTier)),
  };
}
