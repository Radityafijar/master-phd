import { NextResponse } from "next/server";
import { z } from "zod";
import type { OutreachStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { canTransition, shouldUpdateLastContact } from "@/lib/outreach-workflow";
import { getSupervisorById, supervisorInclude } from "@/lib/queries/supervisors";
import { requireOwner } from "@/lib/rbac";

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  universityId: z.string().optional().nullable(),
  department: z.string().optional().nullable(),
  researchAreas: z.string().optional().nullable(),
  email: z.union([z.string().email(), z.literal(""), z.null()]).optional(),
  profileUrl: z.union([z.string().url(), z.literal(""), z.null()]).optional(),
  fitNote: z.string().optional().nullable(),
  nextAction: z.string().optional().nullable(),
  outreachStatus: z
    .enum([
      "NOT_CONTACTED",
      "EMAIL_SENT",
      "FOLLOW_UP_SENT",
      "REPLIED_POSITIVE",
      "INTERVIEW_SCHEDULED",
      "DECLINED",
    ])
    .optional(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const supervisor = await getSupervisorById(id);
  if (!supervisor) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ supervisor });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.supervisor.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (parsed.data.universityId) {
    const university = await prisma.university.findUnique({
      where: { id: parsed.data.universityId },
    });
    if (!university) {
      return NextResponse.json({ error: "University not found" }, { status: 400 });
    }
  }

  const nextStatus = parsed.data.outreachStatus as OutreachStatus | undefined;
  if (nextStatus && !canTransition(existing.outreachStatus, nextStatus)) {
    return NextResponse.json({ error: "Invalid status transition" }, { status: 400 });
  }

  const supervisor = await prisma.supervisor.update({
    where: { id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.universityId !== undefined
        ? { universityId: parsed.data.universityId || null }
        : {}),
      ...(parsed.data.department !== undefined ? { department: parsed.data.department } : {}),
      ...(parsed.data.researchAreas !== undefined
        ? { researchAreas: parsed.data.researchAreas }
        : {}),
      ...(parsed.data.email !== undefined ? { email: parsed.data.email || null } : {}),
      ...(parsed.data.profileUrl !== undefined
        ? { profileUrl: parsed.data.profileUrl || null }
        : {}),
      ...(parsed.data.fitNote !== undefined ? { fitNote: parsed.data.fitNote } : {}),
      ...(parsed.data.nextAction !== undefined ? { nextAction: parsed.data.nextAction } : {}),
      ...(nextStatus
        ? {
            outreachStatus: nextStatus,
            ...(shouldUpdateLastContact(nextStatus) ? { lastContactAt: new Date() } : {}),
          }
        : {}),
    },
    include: supervisorInclude,
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "supervisor.updated",
    entity: "Supervisor",
    entityKey: id,
    before: { outreachStatus: existing.outreachStatus, fitNote: existing.fitNote },
    after: { outreachStatus: supervisor.outreachStatus, fitNote: supervisor.fitNote },
  });

  return NextResponse.json({ supervisor });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.supervisor.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.publication.deleteMany({ where: { supervisorId: id } });
    await tx.programSupervisor.deleteMany({ where: { supervisorId: id } });
    await tx.supervisorResearchArea.deleteMany({ where: { supervisorId: id } });
    await tx.outreachAttempt.deleteMany({ where: { supervisorId: id } });
    await tx.researchIdea.updateMany({
      where: { supervisorId: id },
      data: { supervisorId: null },
    });
    await tx.supervisor.delete({ where: { id } });
    await writeAuditLog(
      {
        actorType: "user",
        actorId: user.id,
        action: "supervisor.deleted",
        entity: "Supervisor",
        entityKey: id,
        before: { name: existing.name },
      },
      tx,
    );
  });

  return NextResponse.json({ ok: true });
}
