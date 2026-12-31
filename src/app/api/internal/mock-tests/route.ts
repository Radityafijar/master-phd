import { NextResponse } from "next/server";
import { z } from "zod";
import type { Prisma } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { toDbPrepType } from "@/lib/prep-meta";
import { requireOwner } from "@/lib/rbac";
import { validateMockTestScores } from "@/lib/score-validation";

const createSchema = z.object({
  prepModuleId: z.string().min(1),
  testType: z.string().min(1),
  takenAt: z.string().min(1),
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

export async function GET(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const url = new URL(request.url);
  const prepModuleId = url.searchParams.get("prepModuleId") ?? undefined;
  const mockTests = await prisma.mockTest.findMany({
    where: prepModuleId ? { prepModuleId } : undefined,
    orderBy: { takenAt: "desc" },
  });
  return NextResponse.json({ mockTests });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const body = await request.json().catch(() => null);
  const parsed = createSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const dbType = toDbPrepType(parsed.data.testType);
  if (!dbType) {
    return NextResponse.json({ error: "Invalid test type" }, { status: 400 });
  }
  const takenAt = parseTakenAt(parsed.data.takenAt);
  if (!takenAt) {
    return NextResponse.json({ error: "Invalid takenAt" }, { status: 400 });
  }

  const scores = validateMockTestScores({
    testType: dbType,
    overall: parsed.data.overall,
    sectionScores: parsed.data.sectionScores,
  });
  if (!scores.ok) {
    return NextResponse.json({ error: scores.error }, { status: 400 });
  }

  const prepModule = await prisma.prepModule.findUnique({
    where: { id: parsed.data.prepModuleId },
  });
  if (!prepModule) {
    return NextResponse.json({ error: "Prep module not found" }, { status: 404 });
  }

  const mockTest = await prisma.mockTest.create({
    data: {
      prepModuleId: parsed.data.prepModuleId,
      testType: dbType,
      takenAt,
      overall: scores.overall,
      sectionScores: (scores.sectionScores ?? undefined) as Prisma.InputJsonValue | undefined,
      source: parsed.data.source ?? null,
      notes: parsed.data.notes ?? null,
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "mock-test.created",
    entity: "MockTest",
    entityKey: mockTest.id,
    after: { prepModuleId: mockTest.prepModuleId, overall: mockTest.overall },
  });

  return NextResponse.json({ mockTest }, { status: 201 });
}
