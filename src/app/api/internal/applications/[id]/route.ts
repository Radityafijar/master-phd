import { NextResponse } from "next/server";
import { z } from "zod";
import type { ApplicationStage } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { APPLICATION_STAGES, stageChangeError } from "@/lib/application-stages";
import { prisma } from "@/lib/db";
import { getApplicationById } from "@/lib/queries/later";
import { requireOwner, requireUser } from "@/lib/rbac";

const patchSchema = z.object({
  intake: z.string().optional().nullable(),
  fundingPlan: z.string().optional().nullable(),
  portalUrl: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  stage: z.enum(APPLICATION_STAGES as [ApplicationStage, ...ApplicationStage[]]).optional(),
  stageNote: z.string().optional().nullable(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const application = await getApplicationById(id);
  if (!application) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({
    application:
      user.role === "OWNER" ? application : { ...application, documents: [] },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.application.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const nextStage = parsed.data.stage;
  if (nextStage && nextStage !== existing.stage) {
    const error = stageChangeError(existing.stage, nextStage);
    if (error) {
      return NextResponse.json({ error }, { status: 400 });
    }
  }

  const application = await prisma.$transaction(async (tx) => {
    await tx.application.update({
      where: { id },
      data: {
        ...(parsed.data.intake !== undefined ? { intake: parsed.data.intake } : {}),
        ...(parsed.data.fundingPlan !== undefined
          ? { fundingPlan: parsed.data.fundingPlan }
          : {}),
        ...(parsed.data.portalUrl !== undefined
          ? { portalUrl: parsed.data.portalUrl }
          : {}),
        ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
        ...(nextStage && nextStage !== existing.stage
          ? {
              stage: nextStage,
              submittedAt:
                nextStage === "SUBMITTED" ? new Date() : existing.submittedAt,
              decisionAt:
                nextStage === "OFFER" ||
                nextStage === "WAITLISTED" ||
                nextStage === "REJECTED" ||
                nextStage === "ACCEPTED" ||
                nextStage === "DECLINED"
                  ? new Date()
                  : existing.decisionAt,
            }
          : {}),
      },
      include: {
        program: { include: { university: true } },
        stageHistory: { orderBy: { changedAt: "asc" } },
      },
    });

    if (nextStage && nextStage !== existing.stage) {
      await tx.applicationStageEvent.create({
        data: {
          applicationId: id,
          fromStage: existing.stage,
          toStage: nextStage,
          note: parsed.data.stageNote ?? null,
        },
      });
    }

    return tx.application.findUniqueOrThrow({
      where: { id },
      include: {
        program: { include: { university: true } },
        stageHistory: { orderBy: { changedAt: "asc" } },
      },
    });
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: nextStage && nextStage !== existing.stage
      ? "application.stage_changed"
      : "application.updated",
    entity: "Application",
    entityKey: id,
    before: { stage: existing.stage },
    after: { stage: application.stage },
  });

  return NextResponse.json({ application });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.application.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.$transaction(async (tx) => {
    await tx.task.updateMany({
      where: { applicationId: id },
      data: { applicationId: null },
    });
    await tx.document.updateMany({
      where: { applicationId: id },
      data: { applicationId: null },
    });
    await tx.outreachAttempt.updateMany({
      where: { applicationId: id },
      data: { applicationId: null },
    });
    await tx.application.delete({ where: { id } });
    await writeAuditLog(
      {
        actorType: "user",
        actorId: user.id,
        action: "application.deleted",
        entity: "Application",
        entityKey: id,
        before: { stage: existing.stage, programId: existing.programId },
      },
      tx,
    );
  });

  return NextResponse.json({ ok: true });
}
