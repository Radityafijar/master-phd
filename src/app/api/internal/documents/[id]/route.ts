import { NextResponse } from "next/server";
import { z } from "zod";
import type { DocumentStatus } from "@prisma/client";
import { getCurrentUser } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { parseDateOnly } from "@/lib/dates";
import { prisma } from "@/lib/db";
import {
  DOCUMENT_CATEGORIES,
  DOCUMENT_STATUSES,
  type DocumentCategory,
} from "@/lib/document-meta";
import { requireOwner } from "@/lib/rbac";

const patchSchema = z.object({
  name: z.string().min(1).optional(),
  category: z
    .enum(DOCUMENT_CATEGORIES as unknown as [DocumentCategory, ...DocumentCategory[]])
    .optional(),
  status: z.enum(DOCUMENT_STATUSES as [DocumentStatus, ...DocumentStatus[]]).optional(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  fileUrl: z.union([z.string().url(), z.literal(""), z.null()]).optional(),
  notes: z.string().optional().nullable(),
  applicationId: z.string().optional().nullable(),
});

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const document = await prisma.document.findUnique({
    where: { id },
    include: { application: { include: { program: true } } },
  });
  if (!document) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  return NextResponse.json({ document });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.document.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "Invalid payload" }, { status: 400 });
  }

  if (parsed.data.applicationId) {
    const application = await prisma.application.findUnique({
      where: { id: parsed.data.applicationId },
      select: { id: true },
    });
    if (!application) {
      return NextResponse.json({ error: "Application not found" }, { status: 400 });
    }
  }

  const document = await prisma.document.update({
    where: { id },
    data: {
      ...(parsed.data.name !== undefined ? { name: parsed.data.name } : {}),
      ...(parsed.data.category !== undefined ? { category: parsed.data.category } : {}),
      ...(parsed.data.status !== undefined ? { status: parsed.data.status } : {}),
      ...(parsed.data.targetDate !== undefined
        ? { targetDate: parseDateOnly(parsed.data.targetDate) }
        : {}),
      ...(parsed.data.fileUrl !== undefined
        ? { fileUrl: parsed.data.fileUrl || null }
        : {}),
      ...(parsed.data.notes !== undefined ? { notes: parsed.data.notes } : {}),
      ...(parsed.data.applicationId !== undefined
        ? { applicationId: parsed.data.applicationId || null }
        : {}),
    },
    include: { application: { include: { program: true } } },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "document.updated",
    entity: "Document",
    entityKey: document.id,
    before: { status: existing.status, applicationId: existing.applicationId },
    after: { status: document.status, applicationId: document.applicationId },
  });

  return NextResponse.json({ document });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const { id } = await context.params;
  const existing = await prisma.document.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await prisma.document.delete({ where: { id } });
  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "document.deleted",
    entity: "Document",
    entityKey: id,
    before: { name: existing.name },
  });

  return NextResponse.json({ ok: true });
}
