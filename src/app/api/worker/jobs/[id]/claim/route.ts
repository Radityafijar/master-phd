import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import {
  DEFAULT_LEASE_MINUTES,
  MAX_LEASE_MINUTES,
  leaseExpiry,
  releaseExpiredLeases,
} from "@/lib/job-lease";
import { authenticateWorkerRequest } from "@/lib/worker-auth";

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const auth = await authenticateWorkerRequest(request);
  if (auth instanceof Response) return auth;
  const { id } = await context.params;
  await releaseExpiredLeases();

  let body: Record<string, unknown> = {};
  if (auth.rawBody) {
    try {
      body = JSON.parse(auth.rawBody) as Record<string, unknown>;
    } catch {
      return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
    }
  }
  const requested =
    typeof body.leaseMinutes === "number"
      ? body.leaseMinutes
      : typeof body.leaseDurationMin === "number"
        ? body.leaseDurationMin
        : DEFAULT_LEASE_MINUTES;
  const minutes = Math.min(Math.max(requested, 1), MAX_LEASE_MINUTES);

  const job = await prisma.researchJob.findUnique({ where: { id } });
  if (!job) {
    return NextResponse.json({ error: "Job not found" }, { status: 404 });
  }
  if (job.status === "IN_PROGRESS" && job.leaseUntil && job.leaseUntil > new Date()) {
    return NextResponse.json({ error: "Job already claimed" }, { status: 409 });
  }
  if (job.status !== "QUEUED" && job.status !== "DISPATCHED") {
    return NextResponse.json({ error: "Job is not claimable" }, { status: 409 });
  }

  const claimed = await prisma.researchJob.update({
    where: { id },
    data: {
      status: "IN_PROGRESS",
      workerId: auth.worker.id,
      claimedAt: new Date(),
      leaseUntil: leaseExpiry(minutes),
    },
  });

  await writeAuditLog({
    actorType: "worker",
    actorId: auth.worker.id,
    action: "job.claimed",
    entity: "ResearchJob",
    entityKey: claimed.id,
    after: { leaseUntil: claimed.leaseUntil },
  });

  return NextResponse.json({
    id: claimed.id,
    status: claimed.status,
    leaseUntil: claimed.leaseUntil?.toISOString(),
    job: claimed,
    leaseId: claimed.id,
    leaseExpiresAt: claimed.leaseUntil?.toISOString(),
  });
}
