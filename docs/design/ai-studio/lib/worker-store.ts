import crypto from 'node:crypto';
import {
  checkIdempotency,
  verifyWorkerHmac,
  type IdempotencyRecord,
} from './hmac';
import { INITIAL_WORKSPACE_STATE } from './seed-data';
import type { ResearchJob, ReviewItem } from './types';

export interface ServerWorkerClient {
  keyId: string;
  secret: string;
  name: string;
  isActive: boolean;
}

export interface IngestAcceptedResponse {
  batchId: string;
  status: 'PENDING_REVIEW';
  items: {
    reviewItemId: string;
    entity: ReviewItem['entity'];
    externalKey: string;
    changeType: 'create' | 'update';
  }[];
  reviewRecords: ReviewItem[];
}

interface WorkerRuntimeStore {
  clients: Map<string, ServerWorkerClient>;
  jobs: Map<string, ResearchJob>;
  usedNonces: Set<string>;
  idempotency: Map<string, IdempotencyRecord<IngestAcceptedResponse>>;
  rateBuckets: Map<string, number[]>;
}

declare global {
  var __gradSchoolWorkerStore: WorkerRuntimeStore | undefined;
}

function getDefaultSecret(): string {
  const fromEnv = process.env.WORKER_DEFAULT_SECRET;
  if (fromEnv && fromEnv.trim().length > 0) return fromEnv.trim();
  // Ephemeral in-memory fallback secret for local preview simulation (never exposed to client bundle)
  return crypto.createHash('sha256').update(`preview-worker-${process.pid}`).digest('hex');
}

export function getWorkerStore(): WorkerRuntimeStore {
  if (!globalThis.__gradSchoolWorkerStore) {
    const defaultKeyId = process.env.WORKER_DEFAULT_KEY_ID || 'wk_raditya_bot_01';
    const clients = new Map<string, ServerWorkerClient>([
      [
        defaultKeyId,
        {
          keyId: defaultKeyId,
          secret: getDefaultSecret(),
          name: 'ResearchBot-Alpha',
          isActive: true,
        },
      ],
    ]);
    const jobs = new Map<string, ResearchJob>();
    for (const j of INITIAL_WORKSPACE_STATE.researchJobs) {
      jobs.set(j.id, { ...j });
    }
    globalThis.__gradSchoolWorkerStore = {
      clients,
      jobs,
      usedNonces: new Set<string>(),
      idempotency: new Map(),
      rateBuckets: new Map(),
    };
  }
  return globalThis.__gradSchoolWorkerStore;
}

export function checkRateLimit(keyId: string): boolean {
  const store = getWorkerStore();
  const limitPerMin = Number(process.env.INGEST_RATE_LIMIT_PER_MIN || 30);
  const now = Date.now();
  const windowMs = 60_000;
  const timestamps = (store.rateBuckets.get(keyId) || []).filter((ts) => now - ts < windowMs);
  if (timestamps.length >= limitPerMin) {
    store.rateBuckets.set(keyId, timestamps);
    return false;
  }
  timestamps.push(now);
  store.rateBuckets.set(keyId, timestamps);
  return true;
}

export function authenticateWorkerRequest(
  req: Request,
  path: string,
  rawBody: string,
): { ok: true; client: ServerWorkerClient } | { ok: false; status: number; error: string } {
  const store = getWorkerStore();
  const keyId = req.headers.get('x-worker-key-id') || '';
  const timestamp = req.headers.get('x-timestamp') || '';
  const nonce = req.headers.get('x-nonce') || '';
  const signature = req.headers.get('x-signature') || '';

  const client = store.clients.get(keyId);
  if (!client || !client.isActive) {
    return { ok: false, status: 401, error: 'Worker client tidak dikenal atau tidak aktif.' };
  }

  if (!checkRateLimit(keyId)) {
    return { ok: false, status: 429, error: 'Rate limit ingest terlampaui. Coba lagi nanti.' };
  }

  const verification = verifyWorkerHmac({
    secret: client.secret,
    keyId,
    method: req.method,
    path,
    timestamp,
    nonce,
    signature,
    rawBody,
    usedNonces: store.usedNonces,
  });

  if (!verification.ok) {
    return { ok: false, status: verification.status ?? 401, error: verification.error ?? 'Unauthorized' };
  }

  return { ok: true, client };
}

export function lookupIdempotency(idempotencyKey: string, rawBody: string) {
  const store = getWorkerStore();
  return checkIdempotency(store.idempotency, idempotencyKey, rawBody);
}

export function saveIdempotency(
  idempotencyKey: string,
  payloadHash: string,
  response: IngestAcceptedResponse,
) {
  const store = getWorkerStore();
  store.idempotency.set(idempotencyKey, {
    payloadHash,
    response,
    createdAt: Date.now(),
  });
}
