import { NextResponse } from "next/server";
import type { IngestEntity, Prisma, ReviewStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/rbac";

export async function GET(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const url = new URL(request.url);
  const entity = url.searchParams.get("entity") as IngestEntity | null;
  const status = (url.searchParams.get("status") ?? "PENDING_REVIEW") as ReviewStatus;

  const where: Prisma.ReviewItemWhereInput = {
    ...(entity ? { entity } : {}),
    ...(status ? { status } : {}),
  };

  const items = await prisma.reviewItem.findMany({
    where,
    include: { batch: { include: { job: true } } },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}
