import { prisma } from "@/lib/db";
import { startOfTodayUtc } from "@/lib/dates";

export async function getDashboardData() {
  const today = startOfTodayUtc();

  const [
    deadlines,
    applications,
    prepModules,
    tasks,
    documents,
    pendingReviewCount,
  ] = await Promise.all([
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
    prisma.task.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.document.groupBy({
      by: ["status"],
      _count: { status: true },
    }),
    prisma.reviewItem.count({ where: { status: "PENDING_REVIEW" } }),
  ]);

  const stageCounts = Object.fromEntries(
    applications.map((row) => [row.stage, row._count.stage]),
  );
  const taskCounts = Object.fromEntries(
    tasks.map((row) => [row.status, row._count.status]),
  );
  const documentCounts = Object.fromEntries(
    documents.map((row) => [row.status, row._count.status]),
  );
  const taskTotal = tasks.reduce((sum, row) => sum + row._count.status, 0);
  const taskDone = taskCounts.DONE ?? 0;
  const documentTotal = documents.reduce((sum, row) => sum + row._count.status, 0);
  const documentReady = documentCounts.VERIFIED ?? 0;

  return {
    deadlines,
    nearestDeadline: deadlines[0] ?? null,
    applications: {
      researching: stageCounts.RESEARCHING ?? 0,
      preparing: stageCounts.PREPARING ?? 0,
      submitted: stageCounts.SUBMITTED ?? 0,
      offered: (stageCounts.OFFER ?? 0) + (stageCounts.ACCEPTED ?? 0),
      total: applications.reduce((sum, row) => sum + row._count.stage, 0),
    },
    prepModules,
    tasks: {
      total: taskTotal,
      done: taskDone,
      percent: taskTotal === 0 ? 0 : Math.round((taskDone / taskTotal) * 100),
    },
    documents: {
      total: documentTotal,
      ready: documentReady,
      complete: documentReady,
      percent:
        documentTotal === 0 ? 0 : Math.round((documentReady / documentTotal) * 100),
      label:
        documentTotal === 0
          ? "0/0 documents complete (0%)"
          : `${documentReady}/${documentTotal} documents complete (${Math.round((documentReady / documentTotal) * 100)}%)`,
    },
    pendingReviewCount,
  };
}
