import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { MILESTONE_STATUSES, withGoalProgress } from "@/lib/goal-progress";
import { requireOwner } from "@/lib/rbac";

const createSchema = z.object({
  title: z.string().min(1),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  status: z.enum(MILESTONE_STATUSES).optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const goal = await prisma.goal.findUnique({ where: { id } });
  if (!goal) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const milestone = await prisma.milestone.create({
    data: {
      goalId: id,
      title: parsed.data.title,
      dueDate: parseDateOnly(parsed.data.dueDate),
      status: parsed.data.status ?? "NOT_STARTED",
    },
  });

  const updated = await prisma.goal.findUniqueOrThrow({
    where: { id },
    include: { milestones: { orderBy: { dueDate: "asc" } } },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "milestone.created",
    entity: "Milestone",
    entityKey: milestone.id,
    after: { title: milestone.title, goalId: id },
  });

  return NextResponse.json(
    { milestone, goal: withGoalProgress(updated) },
    { status: 201 },
  );
}
