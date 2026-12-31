import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireOwner, requireUser } from "@/lib/rbac";
import { addTaskDependency } from "@/lib/task-dependencies";

const createSchema = z.object({
  dependsOnId: z.string().min(1),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const task = await prisma.task.findUnique({ where: { id }, select: { id: true } });
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const dependencies = await prisma.taskDependency.findMany({
    where: { taskId: id },
    include: {
      dependsOn: {
        select: {
          id: true,
          title: true,
          status: true,
          priority: true,
          dueDate: true,
        },
      },
    },
  });
  return NextResponse.json({ dependencies });
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const result = await addTaskDependency(id, parsed.data.dependsOnId);
  if ("error" in result) {
    return NextResponse.json({ error: result.error }, { status: result.status });
  }

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "task.dependency_added",
    entity: "Task",
    entityKey: id,
    after: { dependsOnId: parsed.data.dependsOnId },
  });

  return NextResponse.json(result, { status: 201 });
}
