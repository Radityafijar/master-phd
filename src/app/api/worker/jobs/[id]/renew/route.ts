import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { DEFAULT_LEASE_MINUTES, leaseExpiry } from "@/lib/job-lease";
import { authenticateWorkerRequest } from "@/lib/worker-auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateWorkerRequest(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  const job = await prisma.researchJob.findUnique({ where: { id } });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  if (job.workerId !== auth.worker.id || job.status !== "IN_PROGRESS") {
    return NextResponse.json({ error: "No active lease" }, { status: 409 });
  }

  const updated = await prisma.researchJob.update({
    where: { id },
    data: { leaseUntil: leaseExpiry(DEFAULT_LEASE_MINUTES) },
  });
  return NextResponse.json({
    id: updated.id,
    leaseExpiresAt: updated.leaseUntil?.toISOString(),
  });
}
