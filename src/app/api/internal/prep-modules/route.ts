import { NextResponse } from "next/server";
import { z } from "zod";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import { checklistForType } from "@/lib/prep-checklists";
import {
  PREP_MODULE_TYPES,
  toDbPrepType,
  type PrepModuleType,
} from "@/lib/prep-meta";
import { listPrepModulesDetailed, serializePrepModule, prepModuleInclude } from "@/lib/queries/prep";
import { requireOwner } from "@/lib/rbac";

const createSchema = z.object({
  type: z.enum(PREP_MODULE_TYPES),
  title: z.string().min(1),
  description: z.string().optional().nullable(),
  targetScore: z.string().optional().nullable(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  status: z.string().optional(),
});

export async function GET() {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const modules = await listPrepModulesDetailed();
  return NextResponse.json({ modules });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  const dbType = toDbPrepType(parsed.data.type);
  if (!dbType) {
    return NextResponse.json({ error: "Invalid prep type" }, { status: 400 });
  }

  const titles = checklistForType(parsed.data.type as PrepModuleType);
  const created = await prisma.prepModule.create({
    data: {
      type: dbType,
      title: parsed.data.title,
      description: parsed.data.description ?? null,
      targetScore: parsed.data.targetScore ?? null,
      targetDate: parseDateOnly(parsed.data.targetDate),
      status: parsed.data.status ?? "IN_PROGRESS",
      checklist: {
        create: titles.map((title, index) => ({
          title,
          done: false,
          position: index,
        })),
      },
    },
    include: prepModuleInclude,
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "prep-module.created",
    entity: "PrepModule",
    entityKey: created.id,
    after: { title: created.title, type: created.type },
  });

  return NextResponse.json({ module: serializePrepModule(created) }, { status: 201 });
}
