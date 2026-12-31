import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma, ResearchJobStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireOwner, requireUser } from "@/lib/rbac";
import { writeAuditLog } from "@/lib/audit";

const createSchema = z.object({
  title: z.string().min(1),
  instructions: z.string().min(1),
  targetType: z.string().optional(),
  targetKey: z.string().optional(),
  priority: z.enum(["P1", "P2", "P3", "P4"]).optional(),
});

export async function GET(request: Request) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;
  if (user.role !== "OWNER") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const url = new URL(request.url);
  const statusParam = url.searchParams.get("status");
  const statuses = statusParam
    ?.split(",")
    .map((value) => value.trim())
    .filter(Boolean) as ResearchJobStatus[] | undefined;

  const where: Prisma.ResearchJobWhereInput = statuses?.length
    ? { status: { in: statuses } }
    : {};

  const jobs = await prisma.researchJob.findMany({
    where,
    include: { worker: { select: { id: true, name: true, keyId: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ jobs });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const job = await prisma.researchJob.create({
    data: {
      title: parsed.data.title,
      instructions: parsed.data.instructions,
      targetType: parsed.data.targetType ?? null,
      targetKey: parsed.data.targetKey ?? null,
      priority: parsed.data.priority ?? "P2",
      status: "QUEUED",
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "job.created",
    entity: "ResearchJob",
    entityKey: job.id,
    after: { title: job.title, status: job.status },
  });

  return NextResponse.json({ job }, { status: 201 });
}
