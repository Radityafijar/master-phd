import type { Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

export async function writeAuditLog(
  data: {
    actorType: string;
    actorId?: string | null;
    action: string;
    entity?: string | null;
    entityKey?: string | null;
    before?: Prisma.InputJsonValue | null;
    after?: Prisma.InputJsonValue | null;
    sourceUrl?: string | null;
    requestId?: string | null;
  },
  tx: Prisma.TransactionClient | typeof prisma = prisma,
) {
  return tx.auditLog.create({
    data: {
      actorType: data.actorType,
      actorId: data.actorId ?? null,
      action: data.action,
      entity: data.entity ?? null,
      entityKey: data.entityKey ?? null,
      before: data.before ?? undefined,
      after: data.after ?? undefined,
      sourceUrl: data.sourceUrl ?? null,
      requestId: data.requestId ?? null,
    },
  });
}
