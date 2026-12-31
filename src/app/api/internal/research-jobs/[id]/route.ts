import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/rbac";
import { writeAuditLog } from "@/lib/audit";

const patchSchema = z.object({
  status: z.enum(["CANCELLED"]).optional(),
  title: z.string().min(1).optional(),
  instructions: z.string().min(1).optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const job = await prisma.researchJob.findUnique({
    where: { id },
    include: {
      worker: { select: { id: true, name: true, keyId: true } },
      batches: { include: { items: true }, orderBy: { receivedAt: "desc" } },
    },
  });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  const counts = { pending: 0, approved: 0, rejected: 0 };
  for (const batch of job.batches) {
    for (const item of batch.items) {
      if (item.status === "PENDING_REVIEW") counts.pending += 1;
      if (item.status === "APPROVED") counts.approved += 1;
      if (item.status === "REJECTED") counts.rejected += 1;
    }
  }

  return NextResponse.json({ job, reviewCounts: counts });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const existing = await prisma.researchJob.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }

  const job = await prisma.researchJob.update({
    where: { id },
    data: {
      title: parsed.data.title,
      instructions: parsed.data.instructions,
      ...(parsed.data.status === "CANCELLED"
        ? {
            status: "CANCELLED",
            workerId: null,
            claimedAt: null,
            leaseUntil: null,
          }
        : {}),
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: parsed.data.status === "CANCELLED" ? "job.cancelled" : "job.updated",
    entity: "ResearchJob",
    entityKey: job.id,
    after: { status: job.status },
  });

  return NextResponse.json({ job });
}
