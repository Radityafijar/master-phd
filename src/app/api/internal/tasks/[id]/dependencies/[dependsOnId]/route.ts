import { NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/rbac";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string; dependsOnId: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id, dependsOnId } = await context.params;
  const existing = await prisma.taskDependency.findUnique({
    where: { taskId_dependsOnId: { taskId: id, dependsOnId } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.taskDependency.delete({
    where: { taskId_dependsOnId: { taskId: id, dependsOnId } },
  });
  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "task.dependency_removed",
    entity: "Task",
    entityKey: id,
    before: { dependsOnId },
  });
  return NextResponse.json({ ok: true });
}
