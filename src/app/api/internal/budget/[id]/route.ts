import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireOwner } from "@/lib/rbac";

const patchSchema = z.object({
  category: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
  amount: z.number().int().min(0).optional(),
  actualIdr: z.number().int().min(0).optional(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.budgetItem.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const item = await prisma.budgetItem.update({
    where: { id },
    data: {
      ...(parsed.data.category !== undefined ? { category: parsed.data.category } : {}),
      ...(parsed.data.description !== undefined ? { name: parsed.data.description } : {}),
      ...(parsed.data.amount !== undefined ? { estimatedIdr: parsed.data.amount } : {}),
      ...(parsed.data.actualIdr !== undefined ? { actualIdr: parsed.data.actualIdr } : {}),
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "budget.updated",
    entity: "BudgetItem",
    entityKey: id,
    before: { name: existing.name, estimatedIdr: existing.estimatedIdr },
    after: { name: item.name, estimatedIdr: item.estimatedIdr },
  });

  return NextResponse.json({ item });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.budgetItem.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.budgetItem.delete({ where: { id } });
  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "budget.deleted",
    entity: "BudgetItem",
    entityKey: id,
    before: { name: existing.name },
  });
  return NextResponse.json({ ok: true });
}
