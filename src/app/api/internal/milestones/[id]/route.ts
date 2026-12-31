import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { MILESTONE_STATUSES, withGoalProgress } from "@/lib/goal-progress";
import { requireOwner } from "@/lib/rbac";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  status: z.enum(MILESTONE_STATUSES).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.milestone.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const milestone = await prisma.milestone.update({
    where: { id },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.dueDate !== undefined
        ? { dueDate: parseDateOnly(parsed.data.dueDate) }
        : {}),
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
    },
  });

  const goal = await prisma.goal.findUniqueOrThrow({
    where: { id: milestone.goalId },
    include: { milestones: { orderBy: { dueDate: "asc" } } },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "milestone.updated",
    entity: "Milestone",
    entityKey: milestone.id,
    before: { status: existing.status },
    after: { status: milestone.status },
  });

  return NextResponse.json({ milestone, goal: withGoalProgress(goal) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.milestone.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.task.updateMany({
      where: { milestoneId: id },
      data: { milestoneId: null },
    });
    await tx.milestone.delete({ where: { id } });
    await writeAuditLog(
      {
        actorType: "user",
        actorId: user.id,
        action: "milestone.deleted",
        entity: "Milestone",
        entityKey: id,
        before: { title: existing.title, goalId: existing.goalId },
      },
      tx,
    );
  });

  const goal = await prisma.goal.findUniqueOrThrow({
    where: { id: existing.goalId },
    include: { milestones: { orderBy: { dueDate: "asc" } } },
  });

  return NextResponse.json({ ok: true, goal: withGoalProgress(goal) });
}
