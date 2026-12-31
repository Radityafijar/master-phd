import { prisma } from "@/lib/db";
import { withGoalProgress } from "@/lib/goal-progress";

export async function listGoals() {
  const goals = await prisma.goal.findMany({
    include: { milestones: { orderBy: { dueDate: "asc" } } },
    orderBy: { createdAt: "asc" },
  });
  return goals.map(withGoalProgress);
}

export async function getGoalById(id: string) {
  const goal = await prisma.goal.findUnique({
    where: { id },
    include: { milestones: { orderBy: { dueDate: "asc" } } },
  });
  return goal ? withGoalProgress(goal) : null;
}

export async function listTasks() {
  return prisma.task.findMany({
    include: {
      milestone: { include: { goal: true } },
      application: { include: { program: true } },
      prepModule: true,
      deadline: true,
    },
    orderBy: [{ priority: "asc" }, { dueDate: "asc" }, { createdAt: "asc" }],
  });
}

export async function listTaskFormOptions() {
  const [milestones, applications, prepModules, deadlines] = await Promise.all([
    prisma.milestone.findMany({
      include: { goal: true },
      orderBy: { title: "asc" },
    }),
    prisma.application.findMany({
      include: { program: true },
      orderBy: { updatedAt: "desc" },
    }),
    prisma.prepModule.findMany({ orderBy: { title: "asc" } }),
    prisma.deadline.findMany({ orderBy: { date: "asc" } }),
  ]);

  return {
    milestones: milestones.map((item) => ({
      id: item.id,
      title: item.title,
      goalTitle: item.goal.title,
    })),
    applications: applications.map((item) => ({
      id: item.id,
      label: `${item.program.name} · ${item.intake ?? "Intake"}`,
    })),
    prepModules: prepModules.map((item) => ({ id: item.id, title: item.title })),
    deadlines: deadlines.map((item) => ({ id: item.id, title: item.title })),
  };
}

export async function listApplications() {
  return prisma.application.findMany({
    include: {
      program: { include: { university: true } },
      documents: true,
      stageHistory: { orderBy: { changedAt: "desc" }, take: 3 },
    },
    orderBy: { updatedAt: "desc" },
  });
}

export async function getApplicationById(id: string) {
  return prisma.application.findUnique({
    where: { id },
    include: {
      program: { include: { university: true } },
      documents: true,
      stageHistory: { orderBy: { changedAt: "asc" } },
    },
  });
}

export async function listDocuments() {
  return prisma.document.findMany({
    include: { application: { include: { program: true } } },
    orderBy: [{ category: "asc" }, { name: "asc" }],
  });
}

export async function listKanbanTasks() {
  return prisma.task.findMany({
    include: {
      milestone: { include: { goal: true } },
      application: { include: { program: true } },
      prepModule: true,
      deadline: true,
    },
    orderBy: [{ status: "asc" }, { position: "asc" }, { createdAt: "asc" }],
  });
}

export async function listPrepModules() {
  return prisma.prepModule.findMany({
    include: {
      checklist: { orderBy: { position: "asc" } },
      sessions: { orderBy: { startedAt: "desc" }, take: 5 },
      mockTests: { orderBy: { takenAt: "desc" } },
    },
    orderBy: { title: "asc" },
  });
}

export async function getPrepModuleById(id: string) {
  return prisma.prepModule.findUnique({
    where: { id },
    include: {
      checklist: { orderBy: { position: "asc" } },
      sessions: { orderBy: { startedAt: "desc" } },
      mockTests: { orderBy: { takenAt: "desc" } },
    },
  });
}

export async function listSupervisors() {
  return prisma.supervisor.findMany({
    include: {
      university: true,
      lab: true,
      publications: { orderBy: { year: "desc" }, take: 3 },
      outreachAttempts: { orderBy: { createdAt: "desc" }, take: 3 },
    },
    orderBy: [{ rankingScore: "desc" }, { name: "asc" }],
  });
}

export async function listFamilySupportPrograms() {
  return prisma.program.findMany({
    where: { familySupport: { not: null } },
    include: { university: true },
    orderBy: [{ fundingPriority: "asc" }, { name: "asc" }],
  });
}

export async function listResearchJobs() {
  return prisma.researchJob.findMany({
    include: { worker: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function listReviewItems() {
  return prisma.reviewItem.findMany({
    include: { batch: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function listAuditLogs() {
  return prisma.auditLog.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });
}

export async function listWorkerClients() {
  return prisma.workerClient.findMany({
    select: {
      id: true,
      name: true,
      keyId: true,
      active: true,
      createdAt: true,
    },
    orderBy: { createdAt: "asc" },
  });
}
