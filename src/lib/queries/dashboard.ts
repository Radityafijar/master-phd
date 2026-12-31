import { prisma } from "@/lib/db";
import { startOfTodayUtc } from "@/lib/dates";

export async function getDashboardData() {
  const today = startOfTodayUtc();

  const [deadlines, applications, prepModules] = await Promise.all([
    prisma.deadline.findMany({
      where: { date: { gte: today } },
      include: { program: true, scholarship: true },
      orderBy: { date: "asc" },
      take: 5,
    }),
    prisma.application.groupBy({
      by: ["stage"],
      _count: { stage: true },
    }),
    prisma.prepModule.findMany({
      include: {
        mockTests: { orderBy: { takenAt: "desc" }, take: 1 },
      },
    }),
  ]);

  const stageCounts = Object.fromEntries(
    applications.map((row) => [row.stage, row._count.stage]),
  );

  return {
    deadlines,
    applications: {
      researching: stageCounts.RESEARCHING ?? 0,
      preparing: stageCounts.PREPARING ?? 0,
      submitted: stageCounts.SUBMITTED ?? 0,
      offered:
        (stageCounts.OFFER ?? 0) + (stageCounts.ACCEPTED ?? 0),
      total: applications.reduce((sum, row) => sum + row._count.stage, 0),
    },
    prepModules,
  };
}
