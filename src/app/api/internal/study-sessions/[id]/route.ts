import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { isValidFocus } from "@/lib/study-focus";
import { requireOwner } from "@/lib/rbac";

const patchSchema = z.object({
  startedAt: z.string().min(1).optional(),
  durationMin: z.number().int().positive().optional(),
  focus: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.studySession.findUnique({
    where: { id },
    include: { prepModule: true },
  });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (parsed.data.focus !== undefined && !isValidFocus(existing.prepModule.type, parsed.data.focus)) {
    return NextResponse.json({ error: "Invalid focus for module type" }, { status: 400 });
  }

  const startedAt = parsed.data.startedAt ? new Date(parsed.data.startedAt) : undefined;
  if (startedAt && Number.isNaN(startedAt.getTime())) {
    return NextResponse.json({ error: "Invalid startedAt" }, { status: 400 });
  }

  const session = await prisma.studySession.update({
    where: { id },
    data: {
      ...(startedAt ? { startedAt } : {}),
      ...(parsed.data.durationMin !== undefined ? { durationMin: parsed.data.durationMin } : {}),
      ...(parsed.data.focus !== undefined ? { focus: parsed.data.focus } : {}),
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "study-session.updated",
    entity: "StudySession",
    entityKey: id,
    before: { durationMin: existing.durationMin, focus: existing.focus },
    after: { durationMin: session.durationMin, focus: session.focus },
  });

  return NextResponse.json({ session });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.studySession.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.studySession.delete({ where: { id } });
  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "study-session.deleted",
    entity: "StudySession",
    entityKey: id,
    before: { durationMin: existing.durationMin },
  });

  return NextResponse.json({ ok: true });
}
