import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { checklistProgressValue, fromDbPrepType, normalizePrepStatus } from "@/lib/prep-meta";

export const prepModuleInclude = {
  checklist: { orderBy: { position: "asc" as const } },
  sessions: { orderBy: { startedAt: "desc" as const } },
  mockTests: { orderBy: { takenAt: "desc" as const } },
} satisfies Prisma.PrepModuleInclude;

export function serializePrepModule<
  T extends {
    type: Parameters<typeof fromDbPrepType>[0];
    status: string;
    checklist: Array<{ done: boolean }>;
    mockTests: Array<{ overall: number | null; takenAt: Date }>;
    targetScore: string | null;
  },
>(prepModule: T) {
  const progress = checklistProgressValue(prepModule.checklist);
  const latest = [...prepModule.mockTests].sort(
    (a, b) => b.takenAt.getTime() - a.takenAt.getTime(),
  )[0];
  return {
    ...prepModule,
    type: fromDbPrepType(prepModule.type),
    status: normalizePrepStatus(prepModule.status),
    checklistProgress: progress.label,
    checklistDone: progress.done,
    checklistTotal: progress.total,
    checklistPercent: progress.percent,
    latestScore: latest?.overall ?? null,
    latestScoreLabel:
      latest?.overall != null
        ? `Latest: ${latest.overall} / Target: ${prepModule.targetScore ?? "—"}`
        : null,
  };
}

export async function listPrepModulesDetailed() {
  const modules = await prisma.prepModule.findMany({
    include: prepModuleInclude,
    orderBy: { title: "asc" },
  });
  return modules.map(serializePrepModule);
}

export async function getPrepModuleDetailed(id: string) {
  const prepModule = await prisma.prepModule.findUnique({
    where: { id },
    include: prepModuleInclude,
  });
  return prepModule ? serializePrepModule(prepModule) : null;
}
