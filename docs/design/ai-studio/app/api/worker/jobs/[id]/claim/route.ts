import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateWorkerRequest, getWorkerStore } from '@/lib/worker-store';

const ClaimSchema = z.object({
  leaseMinutes: z.number().int().min(5).max(480).default(120),
});

export async function POST(
  req: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const rawBody = await req.text();
  const url = new URL(req.url);
  const authResult = authenticateWorkerRequest(req, url.pathname, rawBody);
  if (!authResult.ok) {
    return NextResponse.json({ error: authResult.error }, { status: authResult.status });
  }

  const parsedJson = rawBody ? JSON.parse(rawBody) : {};
  const parsed = ClaimSchema.safeParse(parsedJson);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Payload claim tidak valid', details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const store = getWorkerStore();
  const job = store.jobs.get(id);
  if (!job) {
    return NextResponse.json({ error: 'Research job tidak ditemukan.' }, { status: 404 });
  }

  const leaseUntil = new Date(Date.now() + parsed.data.leaseMinutes * 60_000).toISOString();
  job.status = 'IN_PROGRESS';
  job.leaseUntil = leaseUntil;
  job.updatedAt = new Date().toISOString();
  store.jobs.set(id, job);

  return NextResponse.json({
    id: job.id,
    status: job.status,
    leaseUntil: job.leaseUntil,
  });
}
