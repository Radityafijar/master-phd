import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import {
  authenticateWorkerRequest,
  getWorkerStore,
  lookupIdempotency,
  saveIdempotency,
  type IngestAcceptedResponse,
} from '@/lib/worker-store';
import { INITIAL_WORKSPACE_STATE } from '@/lib/seed-data';
import type { ReviewItem } from '@/lib/types';

const IngestItemSchema = z.object({
  entity: z.enum(['university', 'program', 'scholarship', 'deadline', 'requirement', 'source']),
  operation: z.literal('upsert').default('upsert'),
  externalKey: z.string().min(2).max(120),
  data: z.record(z.string(), z.unknown()),
  sourceUrl: z.string().url('sourceUrl wajib berupa URL http/https yang valid'),
  verifiedAt: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'verifiedAt wajib berformat YYYY-MM-DD'),
  confidence: z.enum([
    'HIGH_OFFICIAL',
    'ESTIMATED_PREVIOUS_CYCLE',
    'SECONDARY_VERIFIED',
    'NEEDS_VERIFICATION',
  ]),
});

const IngestPayloadSchema = z.object({
  jobId: z.string().min(2).max(120),
  summary: z.string().min(3).max(500),
  items: z.array(IngestItemSchema).min(1).max(25),
});

export async function POST(req: NextRequest) {
  const rawBody = await req.text();
  const url = new URL(req.url);

  // 1. Verify HMAC-SHA256, timestamp skew (<= 300s), replay nonce, and rate limit
  const authResult = authenticateWorkerRequest(req, url.pathname, rawBody);
  if (!authResult.ok) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  // 2. Enforce mandatory Idempotency-Key header
  const idempotencyKey = req.headers.get('idempotency-key')?.trim();
  if (!idempotencyKey) {
    return NextResponse.json(
      { error: 'Header Idempotency-Key wajib diisi untuk POST /api/worker/ingest.' },
      { status: 422 },
    );
  }

  const idem = lookupIdempotency(idempotencyKey, rawBody);
  if (idem.hit) {
    if (idem.conflict) {
      return NextResponse.json(
        { error: 'Konflik Idempotency-Key: kunci sudah dipakai untuk payload yang berbeda.' },
        { status: 409 },
      );
    }
    return NextResponse.json(idem.response, { status: 202 });
  }

  // 3. Parse and validate JSON payload
  let parsedBody: unknown;
  try {
    parsedBody = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'Body JSON tidak valid.' }, { status: 422 });
  }

  const validated = IngestPayloadSchema.safeParse(parsedBody);
  if (!validated.success) {
    return NextResponse.json(
      {
        error: 'Validasi ingest gagal: pastikan setiap item memiliki sourceUrl dan verifiedAt.',
        details: validated.error.flatten(),
      },
      { status: 422 },
    );
  }

  const { jobId, summary, items } = validated.data;
  const batchId = `batch_${Date.now().toString(36)}`;
  const nowIso = new Date().toISOString();

  // Build ReviewItem records without mutating live tables directly
  const reviewRecords: ReviewItem[] = items.map((item, idx) => {
    let beforeData: Record<string, unknown> = {};
    let changeType: 'create' | 'update' = 'create';

    if (item.entity === 'program') {
      const existing = INITIAL_WORKSPACE_STATE.programs.find(
        (p) => p.externalKey === item.externalKey,
      );
      if (existing) {
        changeType = 'update';
        beforeData = Object.fromEntries(
          Object.keys(item.data).map((k) => [k, (existing as unknown as Record<string, unknown>)[k]]),
        );
      }
    } else if (item.entity === 'scholarship') {
      const existing = INITIAL_WORKSPACE_STATE.scholarships.find(
        (s) => s.externalKey === item.externalKey,
      );
      if (existing) {
        changeType = 'update';
        beforeData = Object.fromEntries(
          Object.keys(item.data).map((k) => [k, (existing as unknown as Record<string, unknown>)[k]]),
        );
      }
    } else if (item.entity === 'deadline') {
      const existing = INITIAL_WORKSPACE_STATE.deadlines.find(
        (d) => d.externalKey === item.externalKey,
      );
      if (existing) {
        changeType = 'update';
        beforeData = Object.fromEntries(
          Object.keys(item.data).map((k) => [k, (existing as unknown as Record<string, unknown>)[k]]),
        );
      }
    }

    return {
      id: `rv_${Date.now().toString(36)}_${idx + 1}`,
      batchId,
      jobId,
      entity: item.entity,
      operation: 'upsert',
      externalKey: item.externalKey,
      changeType,
      status: 'PENDING_REVIEW',
      beforeData,
      proposedData: item.data,
      sourceUrl: item.sourceUrl,
      verifiedAt: item.verifiedAt,
      confidence: item.confidence,
      summary,
      createdAt: nowIso,
    };
  });

  const store = getWorkerStore();
  const job = store.jobs.get(jobId);
  if (job) {
    job.status = 'IN_REVIEW';
    job.updatedAt = nowIso;
    store.jobs.set(jobId, job);
  }

  const responsePayload: IngestAcceptedResponse = {
    batchId,
    status: 'PENDING_REVIEW',
    items: reviewRecords.map((r) => ({
      reviewItemId: r.id,
      entity: r.entity,
      externalKey: r.externalKey,
      changeType: r.changeType,
    })),
    reviewRecords,
  };

  saveIdempotency(idempotencyKey, idem.payloadHash, responsePayload);

  return NextResponse.json(responsePayload, { status: 202 });
}
