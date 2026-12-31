import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { checklistProgressValue } from "@/lib/prep-meta";
import { requireOwner } from "@/lib/rbac";

const patchSchema = z.object({
  done: z.boolean(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.checklistItem.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const item = await prisma.checklistItem.update({
    where: { id },
    data: { done: parsed.data.done },
  });

  let checklistProgress: string | null = null;
  if (item.prepModuleId) {
    const items = await prisma.checklistItem.findMany({
      where: { prepModuleId: item.prepModuleId },
    });
    checklistProgress = checklistProgressValue(items).label;
  }

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "checklist-item.updated",
    entity: "ChecklistItem",
    entityKey: id,
    before: { done: existing.done },
    after: { done: item.done },
  });

  return NextResponse.json({ item, checklistProgress });
}
