---
title: "[Epic] Worker API with HMAC Authentication"
labels: ["epic", "mvp-4", "area-worker", "area-api"]
milestone: "MVP 4"
---

## 📋 Epic Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue, 8. Keamanan API Ingest
- **MVP Phase**: MVP 4
- **Epic Owner**: Owner

## 🎯 Epic Summary

Build the external worker integration: HMAC-signed API for AI research workers to poll jobs, claim them with leases, and submit results. All ingest data goes to review queue, never directly to live tables.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-010a | Research job creation | P1 |
| FR-010b | Worker job polling endpoint | P1 |
| FR-010c | Worker job claim with lease | P2 |
| FR-010d | Worker ingest with HMAC validation | P1 |
| SEC-001a | HMAC signature required | P1 |
| SEC-001b | Timestamp validation (5 min) | P1 |
| SEC-001c | Nonce replay prevention | P1 |
| SEC-001d-e | Idempotency enforcement | P2 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #033 — Worker client management
- [ ] #034 — HMAC signature verification middleware
- [ ] #035 — Research jobs CRUD
- [ ] #036 — Worker job polling endpoint
- [ ] #038 — Worker ingest endpoint

### Should Have (P2)
- [ ] #037 — Worker job claim with lease

## ✅ Epic Definition of Done

- [ ] All P1 stories merged
- [ ] WorkerClient created with keyId and encrypted hmacSecret
- [ ] Ingest rejects: invalid signature, expired timestamp, replay nonce
- [ ] Idempotency-Key returns previous response for same payload
- [ ] Ingest creates ReviewItems, not live data
- [ ] Job polling returns queued jobs
- [ ] Job claim sets IN_PROGRESS and lease

## 🔧 Technical Overview

### Key Components
- `src/app/api/worker/jobs/route.ts` — Job polling
- `src/app/api/worker/jobs/[id]/claim/route.ts` — Job claim
- `src/app/api/worker/ingest/route.ts` — Ingest endpoint
- `src/lib/hmac.ts` — HMAC verification

### Key Data Models
- `WorkerClient` — keyId, hmacSecretEnc, callbackUrl, active
- `ResearchJob` — title, instructions, targetType, targetKey, status (enum)
- `IngestBatch` — workerId, jobId, idempotencyKey, payloadHash
- `ReviewItem` — batchId, entity, operation, proposedData, currentData
- `RequestNonce` — keyId, nonce (unique together)

### Integration Points
- ReviewItem snapshots current live data for diff
- IngestBatch links to ResearchJob

## 🚫 Explicit Non-Goals
- Outgoing webhooks to workers (can be added later)
- Multiple concurrent workers per job
- Worker authentication via OAuth

## 📊 Success Metrics
- Invalid HMAC returns 401 within 50ms
- Nonce replay detected and rejected
- Idempotent request returns same response

## 🏷️ Labels
`epic`, `mvp-4`, `area-worker`, `area-api`
