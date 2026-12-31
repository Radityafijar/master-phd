import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { toDbPrepType } from "@/lib/prep-meta";
import { requireOwner } from "@/lib/rbac";
import { validateMockTestScores } from "@/lib/score-validation";

const patchSchema = z.object({
  testType: z.string().min(1).optional(),
  takenAt: z.string().min(1).optional(),
  overall: z.number().optional().nullable(),
  sectionScores: z.record(z.string(), z.number()).optional().nullable(),
  source: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
});

function parseTakenAt(value: string): Date | null {
  const date = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00.000Z`)
    : new Date(value);
  return Number.isNaN(date.getTime()) ? null : date;
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.mockTest.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const dbType = parsed.data.testType
    ? toDbPrepType(parsed.data.testType)
    : existing.testType;
  if (!dbType) {
    return NextResponse.json({ error: "Invalid test type" }, { status: 400 });
  }
  const takenAt = parsed.data.takenAt ? parseTakenAt(parsed.data.takenAt) : existing.takenAt;
  if (!takenAt) {
    return NextResponse.json({ error: "Invalid takenAt" }, { status: 400 });
  }

  const scores = validateMockTestScores({
    testType: dbType,
    overall: parsed.data.overall !== undefined ? parsed.data.overall : existing.overall,
    sectionScores:
      parsed.data.sectionScores !== undefined
        ? parsed.data.sectionScores
        : existing.sectionScores,
  });
  if (!scores.ok) {
    return NextResponse.json({ error: scores.error }, { status: 400 });
  }

  const mockTest = await prisma.mockTest.update({
    where: { id },
    data: {
      testType: dbType,
      takenAt,
      overall: scores.overall,
      sectionScores: (scores.sectionScores ?? undefined) as Prisma.InputJsonValue | undefined,
      ...(parsed.data.source !== undefined ? { source: parsed.data.source } : {}),
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "mock-test.updated",
    entity: "MockTest",
    entityKey: id,
    before: { overall: existing.overall },
    after: { overall: mockTest.overall },
  });

  return NextResponse.json({ mockTest });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.mockTest.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.mockTest.delete({ where: { id } });
  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "mock-test.deleted",
    entity: "MockTest",
    entityKey: id,
    before: { overall: existing.overall },
  });

  return NextResponse.json({ ok: true });
}
