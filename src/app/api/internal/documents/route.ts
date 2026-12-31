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
import { listDocuments } from "@/lib/queries/later";
import { requireOwner } from "@/lib/rbac";

const createSchema = z.object({
  name: z.string().min(1),
  category: z.enum(DOCUMENT_CATEGORIES as unknown as [DocumentCategory, ...DocumentCategory[]]),
  status: z.enum(DOCUMENT_STATUSES as [DocumentStatus, ...DocumentStatus[]]).optional(),
  targetDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional().nullable(),
  fileUrl: z.string().url().optional().nullable(),
  notes: z.string().optional().nullable(),
  applicationId: z.string().optional().nullable(),
});

export async function GET() {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const documents = await listDocuments();
  const grouped = DOCUMENT_CATEGORIES.map((category) => ({
    category,
    documents: documents.filter((document) => document.category === category),
  }));
  return NextResponse.json({ documents, grouped });
}

export async function POST(request: Request) {
  const user = requireOwner(await getCurrentUser());
  if (user instanceof Response) return user;
  const parsed = createSchema.safeParse(await request.json().catch(() => null));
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

  const document = await prisma.document.create({
    data: {
      name: parsed.data.name,
      category: parsed.data.category,
      status: parsed.data.status ?? "NOT_STARTED",
      targetDate: parseDateOnly(parsed.data.targetDate),
      fileUrl: parsed.data.fileUrl || null,
      notes: parsed.data.notes ?? null,
      applicationId: parsed.data.applicationId || null,
    },
    include: { application: { include: { program: true } } },
  });

  await writeAuditLog({
    actorType: "user",
    actorId: user.id,
    action: "document.created",
    entity: "Document",
    entityKey: document.id,
    after: { name: document.name, category: document.category, status: document.status },
  });

  return NextResponse.json({ document }, { status: 201 });
}
