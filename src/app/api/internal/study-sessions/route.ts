import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { isValidFocus } from "@/lib/study-focus";
import { requireOwner } from "@/lib/rbac";

const createSchema = z.object({
  prepModuleId: z.string().min(1),
  startedAt: z.string().min(1),
  durationMin: z.number().int().positive(),
  focus: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  taskId: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const url = new URL(request.url);
  const prepModuleId = url.searchParams.get("prepModuleId") ?? undefined;
  const sessions = await prisma.studySession.findMany({
    where: prepModuleId ? { prepModuleId } : undefined,
    include: { prepModule: true },
    orderBy: { startedAt: "desc" },
  });
  return NextResponse.json({ sessions });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const startedAt = new Date(parsed.data.startedAt);
  if (Number.isNaN(startedAt.getTime())) {
    return NextResponse.json({ error: "Invalid startedAt" }, { status: 400 });
  }

  const prepModule = await prisma.prepModule.findUnique({
    where: { id: parsed.data.prepModuleId },
  });
  if (!prepModule) {
    return NextResponse.json({ error: "Prep module not found" }, { status: 404 });
  }
  if (!isValidFocus(prepModule.type, parsed.data.focus)) {
    return NextResponse.json({ error: "Invalid focus for module type" }, { status: 400 });
  }

  const session = await prisma.studySession.create({
    data: {
      prepModuleId: parsed.data.prepModuleId,
      startedAt,
      durationMin: parsed.data.durationMin,
      focus: parsed.data.focus ?? null,
      notes: parsed.data.notes ?? null,
      taskId: parsed.data.taskId || null,
    },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "study-session.created",
    entity: "StudySession",
    entityKey: session.id,
    after: { prepModuleId: session.prepModuleId, durationMin: session.durationMin },
  });

  return NextResponse.json({ session }, { status: 201 });
}
