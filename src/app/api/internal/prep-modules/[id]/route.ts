import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { PREP_MODULE_TYPES, toDbPrepType } from "@/lib/prep-meta";
import { getPrepModuleDetailed, prepModuleInclude, serializePrepModule } from "@/lib/queries/prep";
import { requireOwner } from "@/lib/rbac";

const patchSchema = z.object({
  type: z.enum(PREP_MODULE_TYPES).optional(),
  title: z.string().min(1).optional(),
  description: z.string().optional().nullable(),
  targetScore: z.string().optional().nullable(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  status: z.string().optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const prepModule = await getPrepModuleDetailed(id);
  if (!prepModule) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ module: prepModule });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.prepModule.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const dbType = parsed.data.type ? toDbPrepType(parsed.data.type) : undefined;
  if (parsed.data.type && !dbType) {
    return NextResponse.json({ error: "Invalid prep type" }, { status: 400 });
  }

  const updated = await prisma.prepModule.update({
    where: { id },
    data: {
      ...(dbType ? { type: dbType } : {}),
      ...(parsed.data.title !== undefined ? { title: parsed.data.title } : {}),
      ...(parsed.data.description !== undefined
        ? { description: parsed.data.description }
        : {}),
      ...(parsed.data.targetScore !== undefined
        ? { targetScore: parsed.data.targetScore }
        : {}),
      ...(parsed.data.targetDate !== undefined
        ? { targetDate: parseDateOnly(parsed.data.targetDate) }
        : {}),
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
    },
    include: prepModuleInclude,
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "prep-module.updated",
    entity: "PrepModule",
    entityKey: id,
    before: { title: existing.title, status: existing.status },
    after: { title: updated.title, status: updated.status },
  });

  return NextResponse.json({ module: serializePrepModule(updated) });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.prepModule.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.task.updateMany({ where: { prepModuleId: id }, data: { prepModuleId: null } });
    await tx.prepModule.delete({ where: { id } });
    await writeAuditLog(
      {
        actorType: "user",
        actorId: user.id,
        action: "prep-module.deleted",
        entity: "PrepModule",
        entityKey: id,
        before: { title: existing.title },
      },
      tx,
    );
  });

  return NextResponse.json({ ok: true });
}
