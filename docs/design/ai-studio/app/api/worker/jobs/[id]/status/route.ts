import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authenticateWorkerRequest, getWorkerStore } from '@/lib/worker-store';

const StatusSchema = z.object({
  status: z.enum(['QUEUED', 'IN_PROGRESS', 'FAILED', 'CANCELLED']),
  errorMessage: z.string().max(500).optional(),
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

  let bodyObj: unknown;
  try {
    bodyObj = JSON.parse(rawBody);
  } catch {
    return NextResponse.json({ error: 'JSON tidak valid.' }, { status: 422 });
  }

  const parsed = StatusSchema.safeParse(bodyObj);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validasi status gagal', details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const store = getWorkerStore();
  const job = store.jobs.get(id);
  if (!job) {
    return NextResponse.json({ error: 'Research job tidak ditemukan.' }, { status: 404 });
  }

  job.status = parsed.data.status;
  job.errorMessage = parsed.data.errorMessage;
  job.updatedAt = new Date().toISOString();
  store.jobs.set(id, job);

  return NextResponse.json({
    id: job.id,
    status: job.status,
    errorMessage: job.errorMessage ?? null,
    updatedAt: job.updatedAt,
  });
}
