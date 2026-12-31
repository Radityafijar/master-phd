import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { listSupervisorsDetailed, supervisorInclude } from "@/lib/queries/supervisors";
import { requireOwner } from "@/lib/rbac";

const createSchema = z.object({
  name: z.string().min(1),
  universityId: z.string().optional().nullable(),
  department: z.string().optional().nullable(),
  researchAreas: z.string().optional().nullable(),
  email: z.union([z.string().email(), z.literal(""), z.null()]).optional(),
  profileUrl: z.union([z.string().url(), z.literal(""), z.null()]).optional(),
  fitNote: z.string().optional().nullable(),
  nextAction: z.string().optional().nullable(),
});

export async function GET(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const url = new URL(request.url);
  const supervisors = await listSupervisorsDetailed(url.searchParams.get("status") ?? undefined);
  return NextResponse.json({ supervisors });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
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

  const supervisor = await prisma.supervisor.create({
    data: {
      name: parsed.data.name,
      universityId: parsed.data.universityId || null,
      department: parsed.data.department ?? null,
      researchAreas: parsed.data.researchAreas ?? null,
      email: parsed.data.email || null,
      profileUrl: parsed.data.profileUrl || null,
      fitNote: parsed.data.fitNote ?? null,
      nextAction: parsed.data.nextAction ?? null,
      outreachStatus: "NOT_CONTACTED",
    },
    include: supervisorInclude,
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "supervisor.created",
    entity: "Supervisor",
    entityKey: supervisor.id,
    after: { name: supervisor.name, outreachStatus: supervisor.outreachStatus },
  });

  return NextResponse.json({ supervisor }, { status: 201 });
}
