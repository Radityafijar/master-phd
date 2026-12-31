import type { Confidence, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { applyReviewItem } from "@/lib/apply-review";
import { writeAuditLog } from "@/lib/audit";
import { snapshotEntity } from "@/lib/snapshot";

async function maybeCompleteJob(jobId: string | null | undefined, tx: Prisma.TransactionClient) {
  if (!jobId) return;
  const pending = await tx.reviewItem.count({
    where: {
      batch: { jobId },
      status: "PENDING_REVIEW",
    },
  });
  if (pending === 0) {
    await tx.researchJob.update({
      where: { id: jobId },
      data: { status: "COMPLETED", completedAt: new Date(), leaseUntil: null },
    });
  }
}

export async function approveReviewItem(input: {
  id: string;
  userId: string;
  proposedData?: Record<string, unknown>;
  force?: boolean;
}) {
  const item = await prisma.reviewItem.findUnique({
    where: { id: input.id },
    include: { batch: true },
  });
  if (!item) {
    return { status: 404 as const, body: { error: "Review item not found" } };
  }
  if (item.status !== "PENDING_REVIEW") {
    return { status: 409 as const, body: { error: "Review item is not pending" } };
  }

  const live = await snapshotEntity(item.entity, item.externalKey);
  const stale =
    JSON.stringify(live ?? null) !== JSON.stringify(item.currentData ?? null);
  if (stale && !input.force) {
    return {
      status: 409 as const,
      body: {
        error: "Data has been updated since this item was submitted",
        stale: true,
      },
    };
  }

  const proposed = (input.proposedData ??
    (item.proposedData as Record<string, unknown>)) as Record<string, unknown>;

  try {
    await prisma.$transaction(async (tx) => {
      const after = await applyReviewItem(tx, {
        entity: item.entity,
        externalKey: item.externalKey,
        data: proposed,
        sourceUrl: item.sourceUrl,
        verifiedAt: item.verifiedAt,
        confidence: item.confidence as Confidence,
      });
      await tx.reviewItem.update({
        where: { id: item.id },
        data: {
          status: "APPROVED",
          reviewedById: input.userId,
          reviewedAt: new Date(),
          proposedData: proposed as Prisma.InputJsonValue,
        },
      });
      await writeAuditLog(
        {
          actorType: "user",
          actorId: input.userId,
          action: "review.approved",
          entity: item.entity,
          entityKey: item.externalKey,
          before: (item.currentData ?? undefined) as Prisma.InputJsonValue | undefined,
          after: JSON.parse(JSON.stringify(after)) as Prisma.InputJsonValue,
          sourceUrl: item.sourceUrl,
        },
        tx,
      );
      await maybeCompleteJob(item.batch.jobId, tx);
    });
  } catch (error) {
    return {
      status: 422 as const,
      body: { error: error instanceof Error ? error.message : "Cannot approve" },
    };
  }

  return { status: 200 as const, body: { ok: true } };
}

export async function rejectReviewItem(input: {
  id: string;
  userId: string;
  note: string;
}) {
  const item = await prisma.reviewItem.findUnique({
    where: { id: input.id },
    include: { batch: true },
  });
  if (!item) {
    return { status: 404 as const, body: { error: "Review item not found" } };
  }
  if (item.status !== "PENDING_REVIEW") {
    return { status: 409 as const, body: { error: "Review item is not pending" } };
  }
  if (!input.note.trim()) {
    return { status: 422 as const, body: { error: "Reject note is required" } };
  }

  await prisma.$transaction(async (tx) => {
    await tx.reviewItem.update({
      where: { id: item.id },
      data: {
        status: "REJECTED",
        reviewNote: input.note,
        reviewedById: input.userId,
        reviewedAt: new Date(),
      },
    });
    await writeAuditLog(
      {
        actorType: "user",
        actorId: input.userId,
        action: "review.rejected",
        entity: item.entity,
        entityKey: item.externalKey,
        before: (item.currentData ?? undefined) as Prisma.InputJsonValue | undefined,
        after: { note: input.note },
        sourceUrl: item.sourceUrl,
      },
      tx,
    );
    await maybeCompleteJob(item.batch.jobId, tx);
  });

  return { status: 200 as const, body: { ok: true } };
}
