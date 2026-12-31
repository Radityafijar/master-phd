import { NextResponse } from "next/server";
import { z } from "zod";
import type { TaskStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/rbac";
import { TASK_STATUSES } from "@/lib/task-meta";

const reorderSchema = z.object({
  items: z
    .array(
      z.object({
        id: z.string().min(1),
        status: z.enum(TASK_STATUSES as [TaskStatus, ...TaskStatus[]]),
        position: z.number().int().min(0),
      }),
    )
    .min(1),
});

export async function PATCH(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;

  const parsed = reorderSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const ids = parsed.data.items.map((item) => item.id);
  const existing = await prisma.task.findMany({
    where: { id: { in: ids } },
    select: { id: true },
  });
  if (existing.length !== ids.length) {
    return NextResponse.json({ error: "Task not found" }, { status: 404 });
  }

  await prisma.$transaction(
    parsed.data.items.map((item) =>
      prisma.task.update({
        where: { id: item.id },
        data: { status: item.status, position: item.position },
      }),
    ),
  );

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "task.reordered",
    entity: "Task",
    after: { count: parsed.data.items.length },
  });

  return NextResponse.json({ ok: true });
}
