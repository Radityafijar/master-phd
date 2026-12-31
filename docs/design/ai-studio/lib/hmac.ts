import crypto from 'node:crypto';

export const MAX_TIMESTAMP_SKEW_SEC = 300; // 5 minutes

export function sha256Hex(rawBody: string): string {
  return crypto.createHash('sha256').update(rawBody, 'utf8').digest('hex');
}

export function buildCanonicalString(
  method: string,
  path: string,
  timestamp: string,
  nonce: string,
  rawBody: string,
): string {
  const bodyHash = sha256Hex(rawBody);
  return ['v1', method.toUpperCase(), path, timestamp, nonce, bodyHash].join('\n');
}

export function signWorkerRequest(
  secret: string,
  method: string,
  path: string,
  timestamp: string,
  nonce: string,
  rawBody: string,
): string {
  const canonical = buildCanonicalString(method, path, timestamp, nonce, rawBody);
  const digest = crypto.createHmac('sha256', secret).update(canonical, 'utf8').digest('hex');
  return `v1=${digest}`;
}

export function timingSafeCompareSignature(expected: string, given: string): boolean {
  const a = Buffer.from(expected, 'utf8');
  const b = Buffer.from(given, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

export interface HmacVerifyInput {
  secret: string;
  keyId: string;
  method: string;
  path: string;
  timestamp: string;
  nonce: string;
  signature: string;
  rawBody: string;
  nowEpochSec?: number;
  usedNonces: Set<string>;
}

export interface HmacVerifyResult {
  ok: boolean;
  status?: number;
  error?: string;
}

export function verifyWorkerHmac(input: HmacVerifyInput): HmacVerifyResult {
  const { secret, keyId, method, path, timestamp, nonce, signature, rawBody, usedNonces } = input;
  const nowSec = input.nowEpochSec ?? Math.floor(Date.now() / 1000);

  if (!keyId || !timestamp || !nonce || !signature) {
    return { ok: false, status: 401, error: 'Header autentikasi worker tidak lengkap.' };
  }

  const tsNum = Number(timestamp);
  if (!Number.isFinite(tsNum) || Math.abs(nowSec - tsNum) > MAX_TIMESTAMP_SKEW_SEC) {
    return { ok: false, status: 401, error: 'Timestamp kedaluwarsa (> 300 detik dari waktu server).' };
  }

  const nonceComposite = `${keyId}:${nonce}`;
  if (usedNonces.has(nonceComposite)) {
    return { ok: false, status: 401, error: 'Nonce sudah pernah digunakan (replay ditolak).' };
  }

  const expectedSig = signWorkerRequest(secret, method, path, timestamp, nonce, rawBody);
  if (!timingSafeCompareSignature(expectedSig, signature)) {
    return { ok: false, status: 401, error: 'Tanda tangan HMAC-SHA256 tidak valid.' };
  }

  usedNonces.add(nonceComposite);
  return { ok: true };
}

export interface IdempotencyRecord<T> {
  payloadHash: string;
  response: T;
  createdAt: number;
}

export function checkIdempotency<T>(
  store: Map<string, IdempotencyRecord<T>>,
  idempotencyKey: string,
  rawBody: string,
): { hit: boolean; conflict?: boolean; response?: T; payloadHash: string } {
  const payloadHash = sha256Hex(rawBody);
  const existing = store.get(idempotencyKey);
  if (!existing) {
    return { hit: false, payloadHash };
  }
  if (existing.payloadHash !== payloadHash) {
    return { hit: true, conflict: true, payloadHash };
  }
  return { hit: true, conflict: false, response: existing.response, payloadHash };
}
