import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma, Priority, TaskStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireOwner, requireUser } from "@/lib/rbac";
import { missingTaskLinkMessage } from "@/lib/task-links";
import { TASK_PRIORITIES, TASK_STATUSES } from "@/lib/task-meta";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  status: z.enum(TASK_STATUSES as [TaskStatus, ...TaskStatus[]]).optional(),
  priority: z.enum(TASK_PRIORITIES as [Priority, ...Priority[]]).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  milestoneId: z.string().optional().nullable(),
  applicationId: z.string().optional().nullable(),
  prepModuleId: z.string().optional().nullable(),
  deadlineId: z.string().optional().nullable(),
  position: z.number().int().min(0).optional(),
});

const taskInclude = {
  milestone: { include: { goal: true } },
  application: { include: { program: true } },
  prepModule: true,
  deadline: true,
} satisfies Prisma.TaskInclude;

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const task = await prisma.task.findUnique({
    where: { id },
    include: taskInclude,
  });
  if (!task) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ task });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const missing = await missingTaskLinkMessage(parsed.data);
  if (missing) {
    return NextResponse.json({ error: missing }, { status: 400 });
  }

  const task = await prisma.task.update({
    where: { id },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description }
        : {}),
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.priority !== undefined ? { priority: parsed.data.priority } : {}),
      ...(parsed.data.startDate !== undefined
        ? { startDate: parseDateOnly(parsed.data.startDate) }
        : {}),
      ...(parsed.data.dueDate !== undefined
        ? { dueDate: parseDateOnly(parsed.data.dueDate) }
        : {}),
      ...(parsed.data.milestoneId !== undefined
        ? { milestoneId: parsed.data.milestoneId || null }
        : {}),
      ...(parsed.data.applicationId !== undefined
        ? { applicationId: parsed.data.applicationId || null }
        : {}),
      ...(parsed.data.prepModuleId !== undefined
        ? { prepModuleId: parsed.data.prepModuleId || null }
        : {}),
      ...(parsed.data.deadlineId !== undefined
        ? { deadlineId: parsed.data.deadlineId || null }
        : {}),
      ...(parsed.data.position !== undefined ? { position: parsed.data.position } : {}),
    },
    include: taskInclude,
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "task.updated",
    entity: "Task",
    entityKey: task.id,
    before: { status: existing.status, deadlineId: existing.deadlineId },
    after: { status: task.status, deadlineId: task.deadlineId },
  });

  return NextResponse.json({ task });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.task.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.task.updateMany({
      where: { parentId: id },
      data: { parentId: null },
    });
    await tx.studySession.updateMany({
      where: { taskId: id },
      data: { taskId: null },
    });
    await tx.task.delete({ where: { id } });
    await writeAuditLog(
      {
        actorType: "user",
        actorId: user.id,
        action: "task.deleted",
        entity: "Task",
        entityKey: id,
        before: { title: existing.title },
      },
      tx,
    );
  });

  return NextResponse.json({ ok: true });
}
