import { prisma } from "@/lib/db";
import { wouldCreateCycle } from "@/lib/dependencies";

export async function addTaskDependency(taskId: string, dependsOnId: string) {
  const [task, blocker] = await Promise.all([
    prisma.task.findUnique({ where: { id: taskId }, select: { id: true } }),
    prisma.task.findUnique({
      where: { id: dependsOnId },
      select: { id: true, title: true, status: true, priority: true },
    }),
  ]);
  if (!task || !blocker) {
    return { error: "Not found" as const, status: 404 as const };
  }

  const edges = await prisma.taskDependency.findMany({
    select: { taskId: true, dependsOnId: true },
  });
  if (wouldCreateCycle(edges, taskId, dependsOnId)) {
    return { error: "Circular dependency detected" as const, status: 400 as const };
  }

  const existing = edges.find(
    (edge) => edge.taskId === taskId && edge.dependsOnId === dependsOnId,
  );
  if (!existing) {
    await prisma.taskDependency.create({ data: { taskId, dependsOnId } });
  }

  return {
    dependency: {
      taskId,
      dependsOnId,
      dependsOn: blocker,
    },
  };
}
