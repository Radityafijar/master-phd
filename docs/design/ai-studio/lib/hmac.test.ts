import test from 'node:test';
import assert from 'node:assert/strict';
import {
  checkIdempotency,
  signWorkerRequest,
  verifyWorkerHmac,
  type IdempotencyRecord,
} from './hmac';

test('HMAC signing and verification succeeds for valid request', () => {
  const secret = 'test-hmac-secret-key';
  const rawBody = JSON.stringify({ jobId: 'job-1', items: [] });
  const now = 1_800_000_000;
  const ts = String(now);
  const nonce = 'nonce-abc-123';
  const sig = signWorkerRequest(secret, 'POST', '/api/worker/ingest', ts, nonce, rawBody);
  const usedNonces = new Set<string>();

  const res = verifyWorkerHmac({
    secret,
    keyId: 'wk_1',
    method: 'POST',
    path: '/api/worker/ingest',
    timestamp: ts,
    nonce,
    signature: sig,
    rawBody,
    nowEpochSec: now + 10,
    usedNonces,
  });

  assert.equal(res.ok, true);
  assert.equal(usedNonces.has('wk_1:nonce-abc-123'), true);
});

test('HMAC rejects tampered body, expired timestamp, and replayed nonce', () => {
  const secret = 'test-hmac-secret-key';
  const rawBody = '{"a":1}';
  const now = 1_800_000_000;
  const ts = String(now);
  const nonce = 'nonce-replay';
  const sig = signWorkerRequest(secret, 'POST', '/api/worker/ingest', ts, nonce, rawBody);
  const usedNonces = new Set<string>();

  // Tampered body
  const tampered = verifyWorkerHmac({
    secret,
    keyId: 'wk_1',
    method: 'POST',
    path: '/api/worker/ingest',
    timestamp: ts,
    nonce,
    signature: sig,
    rawBody: '{"a":2}',
    nowEpochSec: now,
    usedNonces,
  });
  assert.equal(tampered.ok, false);
  assert.equal(tampered.status, 401);

  // Expired timestamp (> 300s)
  const expired = verifyWorkerHmac({
    secret,
    keyId: 'wk_1',
    method: 'POST',
    path: '/api/worker/ingest',
    timestamp: String(now - 305),
    nonce: 'nonce-exp',
    signature: signWorkerRequest(secret, 'POST', '/api/worker/ingest', String(now - 305), 'nonce-exp', rawBody),
    rawBody,
    nowEpochSec: now,
    usedNonces,
  });
  assert.equal(expired.ok, false);
  assert.equal(expired.status, 401);

  // Valid first call, then replay with same nonce must fail
  const first = verifyWorkerHmac({
    secret,
    keyId: 'wk_1',
    method: 'POST',
    path: '/api/worker/ingest',
    timestamp: ts,
    nonce,
    signature: sig,
    rawBody,
    nowEpochSec: now,
    usedNonces,
  });
  assert.equal(first.ok, true);

  const replay = verifyWorkerHmac({
    secret,
    keyId: 'wk_1',
    method: 'POST',
    path: '/api/worker/ingest',
    timestamp: ts,
    nonce,
    signature: sig,
    rawBody,
    nowEpochSec: now + 1,
    usedNonces,
  });
  assert.equal(replay.ok, false);
  assert.equal(replay.status, 401);
});

test('Idempotency returns cached response for identical payload and conflict for different payload', () => {
  const store = new Map<string, IdempotencyRecord<{ batchId: string }>>();
  const bodyA = '{"jobId":"j1"}';
  const check1 = checkIdempotency(store, 'idem-1', bodyA);
  assert.equal(check1.hit, false);

  store.set('idem-1', {
    payloadHash: check1.payloadHash,
    response: { batchId: 'batch-1' },
    createdAt: Date.now(),
  });

  const check2 = checkIdempotency(store, 'idem-1', bodyA);
  assert.equal(check2.hit, true);
  assert.equal(check2.conflict, false);
  assert.deepEqual(check2.response, { batchId: 'batch-1' });

  const check3 = checkIdempotency(store, 'idem-1', '{"jobId":"j2"}');
  assert.equal(check3.hit, true);
  assert.equal(check3.conflict, true);
});
