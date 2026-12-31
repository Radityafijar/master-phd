import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { releaseExpiredLeases } from "@/lib/job-lease";
import { authenticateWorkerRequest } from "@/lib/worker-auth";

export async function GET(request: Request) {
  const auth = await authenticateWorkerRequest(request);
  if (auth instanceof Response) return auth;

  await releaseExpiredLeases();

  const url = new URL(request.url);
  const limit = Math.min(Number(url.searchParams.get("limit") ?? "5") || 5, 50);
  const targetType = url.searchParams.get("targetType") ?? undefined;
  const cursor = url.searchParams.get("cursor") ?? undefined;
  const status = (url.searchParams.get("status") ?? "queued").toUpperCase();

  const jobs = await prisma.researchJob.findMany({
    where: {
      status: status === "QUEUED" ? "QUEUED" : "QUEUED",
      ...(targetType ? { targetType } : {}),
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });

  const hasMore = jobs.length > limit;
  const page = hasMore ? jobs.slice(0, limit) : jobs;

  return NextResponse.json({
    jobs: page.map((job) => ({
      id: job.id,
      title: job.title,
      instructions: job.instructions,
      targetType: job.targetType,
      targetKey: job.targetKey,
      priority: job.priority,
      createdAt: job.createdAt.toISOString(),
    })),
    hasMore,
    cursor: hasMore ? page[page.length - 1]?.id : undefined,
  });
}
