import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma, Priority, TaskStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { requireOwner, requireUser } from "@/lib/rbac";
import { missingTaskLinkMessage } from "@/lib/task-links";
import { addTaskDependency } from "@/lib/task-dependencies";
import {
  TASK_PRIORITIES,
  TASK_STATUSES,
  parseStatusFilter,
} from "@/lib/task-meta";

const createSchema = z.object({
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  status: z.enum(TASK_STATUSES as [TaskStatus, ...TaskStatus[]]).optional(),
  priority: z.enum(TASK_PRIORITIES as [Priority, ...Priority[]]).optional(),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  dueDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  milestoneId: z.string().optional().nullable(),
  applicationId: z.string().optional().nullable(),
  prepModuleId: z.string().optional().nullable(),
  deadlineId: z.string().optional().nullable(),
  dependsOnIds: z.array(z.string().min(1)).optional(),
});

const taskInclude = {
  milestone: { include: { goal: true } },
  application: { include: { program: true } },
  prepModule: true,
  deadline: true,
} satisfies Prisma.TaskInclude;

export async function GET(request: Request) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;

  const url = new URL(request.url);
  const statuses = parseStatusFilter(url.searchParams.get("status"));
  const where: Prisma.TaskWhereInput = statuses ? { status: { in: statuses } } : {};

  const tasks = await prisma.task.findMany({
    where,
    include: taskInclude,
    orderBy: [{ priority: "asc" }, { dueDate: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ tasks });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const missing = await missingTaskLinkMessage(parsed.data);
  if (missing) {
    return NextResponse.json({ error: missing }, { status: 400 });
  }

  const task = await prisma.task.create({
    data: {
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      status: parsed.data.status ?? "TODO",
      priority: parsed.data.priority ?? "P3",
      startDate: parseDateOnly(parsed.data.startDate),
      dueDate: parseDateOnly(parsed.data.dueDate),
      milestoneId: parsed.data.milestoneId || null,
      applicationId: parsed.data.applicationId || null,
      prepModuleId: parsed.data.prepModuleId || null,
      deadlineId: parsed.data.deadlineId || null,
      position:
        ((
          await prisma.task.aggregate({
            where: { status: parsed.data.status ?? "TODO" },
            _max: { position: true },
          })
        )._max.position ?? -1) + 1,
    },
    include: taskInclude,
  });

  for (const dependsOnId of parsed.data.dependsOnIds ?? []) {
    const result = await addTaskDependency(task.id, dependsOnId);
    if ("error" in result) {
      await prisma.task.delete({ where: { id: task.id } });
      return NextResponse.json({ error: result.error }, { status: result.status });
    }
  }

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "task.created",
    entity: "Task",
    entityKey: task.id,
    after: { title: task.title, status: task.status, priority: task.priority },
  });

  return NextResponse.json({ task }, { status: 201 });
}
