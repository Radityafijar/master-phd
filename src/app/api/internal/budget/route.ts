import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { BUDGET_CATEGORIES } from "@/lib/budget";
import { prisma } from "@/lib/db";
import { listBudgetItems } from "@/lib/queries/later";
import { requireOwner, requireUser } from "@/lib/rbac";

const createSchema = z.object({
  category: z.string().min(1),
  description: z.string().min(1),
  amount: z.number().int().min(0),
  actualIdr: z.number().int().min(0).optional(),
});

export async function GET() {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;
  const items = await listBudgetItems();
  return NextResponse.json({ items });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const category = BUDGET_CATEGORIES.includes(
    parsed.data.category as (typeof BUDGET_CATEGORIES)[number],
  )
    ? parsed.data.category
    : parsed.data.category;

  const item = await prisma.budgetItem.create({
    data: {
      externalKey: `manual-${crypto.randomUUID()}`,
      name: parsed.data.description,
      category,
      estimatedIdr: parsed.data.amount,
      actualIdr: parsed.data.actualIdr ?? 0,
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "budget.created",
    entity: "BudgetItem",
    entityKey: item.id,
    after: { name: item.name, category: item.category, estimatedIdr: item.estimatedIdr },
  });

  return NextResponse.json({ item }, { status: 201 });
}
