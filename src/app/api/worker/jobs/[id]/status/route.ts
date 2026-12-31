import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { authenticateWorkerRequest } from "@/lib/worker-auth";

const schema = z.object({
  status: z.enum(["FAILED", "IN_PROGRESS"]),
  errorMessage: z.string().optional(),
});

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateWorkerRequest(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  const parsed = schema.safeParse(auth.rawBody ? JSON.parse(auth.rawBody) : null);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const job = await prisma.researchJob.findUnique({ where: { id } });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  if (job.workerId && job.workerId !== auth.worker.id) {
    return NextResponse.json({ error: "Job claimed by another worker" }, { status: 409 });
  }

  const updated = await prisma.researchJob.update({
    where: { id },
    data: {
      status: parsed.data.status,
      errorMessage: parsed.data.errorMessage ?? null,
      ...(parsed.data.status === "FAILED"
        ? { leaseUntil: null }
        : {}),
    },
  });

  await writeAuditLog({
    actorType: "worker",
    actorId: auth.worker.id,
    action: "job.status",
    entity: "ResearchJob",
    entityKey: updated.id,
    after: { status: updated.status, errorMessage: updated.errorMessage },
  });

  return NextResponse.json({ job: updated });
}
