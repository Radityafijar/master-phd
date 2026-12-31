import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { GOAL_STATUSES, withGoalProgress } from "@/lib/goal-progress";
import { getGoalById } from "@/lib/queries/later";
import { requireOwner, requireUser } from "@/lib/rbac";

const patchSchema = z.object({
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  status: z.enum(GOAL_STATUSES).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const goal = await getGoalById(id);
  if (!goal) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ goal });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.goal.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const goal = await prisma.goal.update({
    where: { id },
    data: {
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description }
        : {}),
      ...(parsed.data.targetDate !== undefined
        ? { targetDate: parseDateOnly(parsed.data.targetDate) }
        : {}),
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
    },
    include: { milestones: { orderBy: { dueDate: "asc" } } },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "goal.updated",
    entity: "Goal",
    entityKey: goal.id,
    before: { title: existing.title, status: existing.status },
    after: { title: goal.title, status: goal.status },
  });

  return NextResponse.json({ goal: withGoalProgress(goal) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.goal.findUnique({
    where: { id },
    include: { milestones: { select: { id: true } } },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const milestoneIds = existing.milestones.map((item) => item.id);
  await prisma.$transaction(async (tx) => {
    if (milestoneIds.length > 0) {
      await tx.task.updateMany({
        where: { milestoneId: { in: milestoneIds } },
        data: { milestoneId: null },
      });
    }
    await tx.goal.delete({ where: { id } });
    await writeAuditLog(
      {
        actorType: "user",
        actorId: user.id,
        action: "goal.deleted",
        entity: "Goal",
        entityKey: id,
        before: { title: existing.title },
      },
      tx,
    );
  });

  return NextResponse.json({ ok: true });
}
