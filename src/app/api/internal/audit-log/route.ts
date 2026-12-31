import { NextResponse } from "next/server";
import type { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/rbac";

export async function GET(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const url = new URL(request.url);
  const page = Math.max(Number(url.searchParams.get("page") ?? "1") || 1, 1);
  const take = 50;
  const action = url.searchParams.get("action") ?? undefined;
  const entity = url.searchParams.get("entity") ?? undefined;
  const actor = url.searchParams.get("actor") ?? undefined;
  const q = url.searchParams.get("q") ?? undefined;
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");

  const where: Prisma.AuditLogWhereInput = {
    ...(action ? { action } : {}),
    ...(entity ? { entity } : {}),
    ...(actor ? { OR: [{ actorType: actor }, { actorId: actor }] } : {}),
    ...(q ? { entityKey: { contains: q, mode: "insensitive" } } : {}),
    ...(from || to
      ? {
          createdAt: {
            ...(from ? { gte: new Date(from) } : {}),
            ...(to ? { lte: new Date(`${to}T23:59:59.999Z`) } : {}),
          },
        }
      : {}),
  };

  const [total, items] = await Promise.all([
    prisma.auditLog.count({ where }),
    prisma.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * take,
      take,
    }),
  ]);

  return NextResponse.json({
    items,
    page,
    pageSize: take,
    total,
    hasMore: page * take < total,
  });
}
