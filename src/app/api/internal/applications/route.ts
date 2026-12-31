import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { requireOwner, requireUser } from "@/lib/rbac";
import { listApplications } from "@/lib/queries/later";

const createSchema = z.object({
  programId: z.string().min(1),
  intake: z.string().optional().nullable(),
  fundingPlan: z.string().optional().nullable(),
  portalUrl: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

export async function GET() {
  const user = requireUser(await getCurrentUser());
  if (user instanceof Response) return user;
  const applications = await listApplications();
  const canSeeDocuments = user.role === "OWNER";
  return NextResponse.json({
    applications: applications.map((item) => ({
      ...item,
      documents: canSeeDocuments ? item.documents : [],
      programId: item.programId,
      programName: item.program.name,
    })),
  });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const program = await prisma.program.findFirst({
    where: {
      OR: [{ id: parsed.data.programId }, { externalKey: parsed.data.programId }],
    },
  });
  if (!program) {
    return NextResponse.json({ error: "Program not found" }, { status: 404 });
  }

  const application = await prisma.$transaction(async (tx) => {
    const created = await tx.application.create({
      data: {
        programId: program.id,
        intake: parsed.data.intake ?? program.targetIntake,
        fundingPlan: parsed.data.fundingPlan ?? null,
        portalUrl: parsed.data.portalUrl ?? null,
        notes: parsed.data.notes ?? null,
        stage: "RESEARCHING",
      },
      include: { program: { include: { university: true } } },
    });
    await tx.applicationStageEvent.create({
      data: {
        applicationId: created.id,
        fromStage: null,
        toStage: "RESEARCHING",
      },
    });
    return created;
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "application.created",
    entity: "Application",
    entityKey: application.id,
    after: {
      programId: application.programId,
      stage: application.stage,
      intake: application.intake,
    },
  });

  return NextResponse.json({ application }, { status: 201 });
}
