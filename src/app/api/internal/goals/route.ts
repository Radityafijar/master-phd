import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { GOAL_STATUSES, withGoalProgress } from "@/lib/goal-progress";
import { requireOwner, requireUser } from "@/lib/rbac";
import { listGoals } from "@/lib/queries/later";

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  status: z.enum(GOAL_STATUSES).optional(),
});

export async function GET() {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;
  const goals = await listGoals();
  return NextResponse.json({ goals });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const goal = await prisma.goal.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      targetDate: parseDateOnly(parsed.data.targetDate),
      status: parsed.data.status ?? "NOT_STARTED",
    },
    include: { milestones: true },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "goal.created",
    entity: "Goal",
    entityKey: goal.id,
    after: { title: goal.title, status: goal.status },
  });

  return NextResponse.json({ goal: withGoalProgress(goal) }, { status: 201 });
}
