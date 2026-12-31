import type { Confidence, IngestOperation, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { writeAuditLog } from "@/lib/audit";
import { parseIngestEntity } from "@/lib/ingest-entities";
import { sha256Hex } from "@/lib/hmac";
import { snapshotEntity } from "@/lib/snapshot";

const CONFIDENCE = new Set([
  "HIGH_OFFICIAL",
  "MEDIUM_SECONDARY",
  "MEDIUM_CONTACTED",
  "ESTIMATED_PREVIOUS_CYCLE",
  "UNVERIFIED",
]);

export type IngestItemInput = {
  entity: string;
  operation?: string;
  externalKey: string;
  data?: Record<string, unknown>;
  proposedData?: Record<string, unknown>;
  sourceUrl?: string;
  verifiedAt?: string;
  confidence?: string;
};

export type IngestPayload = {
  jobId?: string;
  summary?: string;
  items: IngestItemInput[];
};

function parseVerifiedAt(value?: string): Date | null {
  if (!value) return null;
  const parsed = new Date(value.length === 10 ? `${value}T00:00:00.000Z` : value);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}

export async function processIngest(input: {
  workerId: string;
  idempotencyKey: string;
  rawBody: string;
  payload: IngestPayload;
}) {
  const payloadHash = sha256Hex(input.rawBody);
  const existing = await prisma.ingestBatch.findUnique({
    where: { idempotencyKey: input.idempotencyKey },
    include: { items: true },
  });
  if (existing) {
    if (existing.payloadHash !== payloadHash) {
      return {
        status: 409 as const,
        body: { error: "Idempotency key reused with different payload" },
      };
    }
    return {
      status: 200 as const,
      body: batchResponse(existing.id, existing.items),
    };
  }

  if (!Array.isArray(input.payload.items) || input.payload.items.length === 0) {
    return { status: 422 as const, body: { error: "items wajib diisi" } };
  }
  if (input.payload.items.length > 100) {
    return { status: 400 as const, body: { error: "Maximum 100 items per batch" } };
  }

  const prepared: Array<{
    entity: NonNullable<ReturnType<typeof parseIngestEntity>>;
    operation: IngestOperation;
    externalKey: string;
    proposedData: Prisma.InputJsonValue;
    currentData: Prisma.InputJsonValue | null;
    sourceUrl: string;
    verifiedAt: Date;
    confidence: Confidence;
    changeType: "create" | "update";
  }> = [];

  for (const item of input.payload.items) {
    const entity = parseIngestEntity(item.entity);
    if (!entity) {
      return { status: 400 as const, body: { error: `Invalid entity type: ${item.entity}` } };
    }
    if (!item.externalKey) {
      return { status: 422 as const, body: { error: "externalKey wajib diisi" } };
    }
    const sourceUrl = item.sourceUrl ?? "";
    const verifiedAt = parseVerifiedAt(item.verifiedAt);
    if (!sourceUrl || !verifiedAt) {
      return { status: 422 as const, body: { error: "sourceUrl dan verifiedAt wajib diisi" } };
    }
    const confidence = (item.confidence ?? "UNVERIFIED") as Confidence;
    if (!CONFIDENCE.has(confidence)) {
      return { status: 422 as const, body: { error: `Invalid confidence: ${item.confidence}` } };
    }
    const proposed = item.data ?? item.proposedData ?? {};
    const current = await snapshotEntity(entity, item.externalKey);
    prepared.push({
      entity,
      operation: item.operation?.toUpperCase() === "DELETE" ? "DELETE" : "UPSERT",
      externalKey: item.externalKey,
      proposedData: proposed as Prisma.InputJsonValue,
      currentData: current,
      sourceUrl,
      verifiedAt,
      confidence,
      changeType: current ? "update" : "create",
    });
  }

  const batch = await prisma.$transaction(async (tx) => {
    for (const item of prepared) {
      await tx.reviewItem.updateMany({
        where: {
          entity: item.entity,
          externalKey: item.externalKey,
          status: "PENDING_REVIEW",
        },
        data: { status: "SUPERSEDED" },
      });
    }

    const created = await tx.ingestBatch.create({
      data: {
        workerId: input.workerId,
        jobId: input.payload.jobId ?? null,
        idempotencyKey: input.idempotencyKey,
        payloadHash,
        itemCount: prepared.length,
        items: {
          create: prepared.map((item) => ({
            entity: item.entity,
            operation: item.operation,
            externalKey: item.externalKey,
            proposedData: item.proposedData,
            currentData: item.currentData ?? undefined,
            sourceUrl: item.sourceUrl,
            verifiedAt: item.verifiedAt,
            confidence: item.confidence,
            status: "PENDING_REVIEW",
          })),
        },
      },
      include: { items: true },
    });

    if (input.payload.jobId) {
      await tx.researchJob.updateMany({
        where: { id: input.payload.jobId },
        data: {
          status: "IN_REVIEW",
          resultSummary: input.payload.summary ?? null,
        },
      });
    }

    await writeAuditLog(
      {
        actorType: "worker",
        actorId: input.workerId,
        action: "ingest.received",
        entity: "IngestBatch",
        entityKey: created.id,
        after: { itemCount: prepared.length, jobId: input.payload.jobId ?? null },
      },
      tx,
    );

    return created;
  });

  return {
    status: 202 as const,
    body: batchResponse(batch.id, batch.items),
  };
}

function batchResponse(
  batchId: string,
  items: Array<{
    id: string;
    entity: string;
    externalKey: string;
    currentData: Prisma.JsonValue | null;
  }>,
) {
  return {
    batchId,
    status: "PENDING_REVIEW",
    items: items.map((item) => ({
      reviewItemId: item.id,
      entity: item.entity,
      externalKey: item.externalKey,
      changeType: item.currentData ? "update" : "create",
    })),
  };
}
