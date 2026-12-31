import crypto from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { signWorkerRequest } from '@/lib/hmac';
import { getWorkerStore } from '@/lib/worker-store';
import { POST as ingestPost } from '../ingest/route';

const SimulateSchema = z.object({
  mode: z.enum(['valid', 'invalid_signature', 'expired_timestamp', 'missing_source']).default('valid'),
  jobId: z.string().min(2).max(120),
  externalKey: z.string().min(2).max(120).default('PRG-038'),
  entity: z.enum(['program', 'scholarship', 'deadline']).default('program'),
  proposedDeadline: z.string().default('2028-01-05'),
  summary: z.string().min(3).max(500).default('Simulasi hasil riset worker terverifikasi HMAC-SHA256.'),
  sourceUrl: z.string().default('https://admissions.kaust.edu.sa/how-to-apply/admission-timelines'),
  idempotencyKey: z.string().optional(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: 'JSON tidak valid.' }, { status: 400 });
  }

  const parsed = SimulateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Parameter simulasi tidak valid.', details: parsed.error.flatten() },
      { status: 422 },
    );
  }

  const { mode, jobId, externalKey, entity, proposedDeadline, summary, sourceUrl, idempotencyKey } =
    parsed.data;

  const store = getWorkerStore();
  const client = Array.from(store.clients.values())[0];
  if (!client) {
    return NextResponse.json({ error: 'Belum ada worker client aktif.' }, { status: 500 });
  }

  const nowSec = Math.floor(Date.now() / 1000);
  const ts = mode === 'expired_timestamp' ? String(nowSec - 600) : String(nowSec);
  const nonce = `sim_${crypto.randomBytes(6).toString('hex')}`;
  const path = '/api/worker/ingest';

  const payload = {
    jobId,
    summary,
    items: [
      {
        entity,
        operation: 'upsert',
        externalKey,
        data:
          entity === 'scholarship'
            ? { closeDate: proposedDeadline, notes: summary }
            : {
                deadline: proposedDeadline,
                deadlineBasis: `Pembaruan worker: ${summary}`,
              },
        sourceUrl: mode === 'missing_source' ? '' : sourceUrl,
        verifiedAt: new Date().toISOString().slice(0, 10),
        confidence: 'ESTIMATED_PREVIOUS_CYCLE',
      },
    ],
  };

  const rawBody = JSON.stringify(payload);
  const validSig = signWorkerRequest(client.secret, 'POST', path, ts, nonce, rawBody);
  const signature = mode === 'invalid_signature' ? 'v1=0000deadbeefinvalid' : validSig;
  const idemKey = idempotencyKey?.trim() || `idem_${Date.now().toString(36)}`;

  const internalReq = new NextRequest('http://localhost:3000/api/worker/ingest', {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-worker-key-id': client.keyId,
      'x-timestamp': ts,
      'x-nonce': nonce,
      'x-signature': signature,
      'idempotency-key': idemKey,
    },
    body: rawBody,
  });

  const ingestRes = await ingestPost(internalReq);
  const ingestJson = await ingestRes.json();

  return NextResponse.json(
    {
      httpStatus: ingestRes.status,
      mode,
      signedHeaders: {
        'X-Worker-Key-Id': client.keyId,
        'X-Timestamp': ts,
        'X-Nonce': nonce,
        'X-Signature': `${signature.slice(0, 18)}...`,
        'Idempotency-Key': idemKey,
      },
      response: ingestJson,
    },
    { status: 200 },
  );
}
