---
title: "Worker ingest endpoint"
labels: ["feature", "mvp-4", "priority-P1", "area-worker", "area-api", "security"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue, 8. Keamanan API Ingest
- **Requirement ID**: FR-010d, SEC-001d, SEC-001e
- **MVP Phase**: MVP 4
- **Dependencies**: #034 (HMAC verification), #035 (Research jobs)

## 🎯 User Story
As a **worker client**,
I want to submit research results via API,
So that data goes to review queue for human approval.

## 📝 Description
Implement ingest endpoint that accepts research results with HMAC auth. Creates IngestBatch and ReviewItems. Supports idempotency via Idempotency-Key header.

## ✅ Acceptance Criteria

### AC1: Submit Ingest
```gherkin
Given worker has claimed job "Research Australian AI"
When worker calls POST /api/worker/ingest with:
  Headers:
    X-Key-Id: wk_abc123
    X-Timestamp: ...
    X-Nonce: ...
    X-Signature: ...
    Idempotency-Key: ingest-batch-001
  Body:
    {
      "jobId": "[job-id]",
      "items": [
        {
          "entity": "PROGRAM",
          "operation": "CREATE",
          "externalKey": "melbourne-ai-ms",
          "proposedData": { "name": "MS AI", "university": "Melbourne", ... }
        }
      ]
    }
Then IngestBatch is created
And ReviewItem is created for each item
And response is 201 with batch details
```

### AC2: Idempotency
```gherkin
Given ingest with Idempotency-Key "batch-001" was processed
When worker sends same request with same Idempotency-Key
Then response is 200 (not 201)
And same batch response is returned
And no duplicate ReviewItems are created
```

### AC3: Payload Hash Validation
```gherkin
Given previous ingest with Idempotency-Key "batch-001" and body hash ABC
When worker sends different body with same Idempotency-Key
Then response is 409 Conflict: "Idempotency key reused with different payload"
```

### AC4: Review Item Creation
```gherkin
Given ingest item for existing program "kaust-ms-cs"
When ReviewItem is created
Then:
  - entity = "PROGRAM"
  - operation = "UPDATE"
  - proposedData = submitted data
  - currentData = snapshot of existing program data
  - status = PENDING_REVIEW
```

### AC5: Create vs Update Detection
```gherkin
Given item with externalKey "new-program-123" (doesn't exist)
When processed
Then operation = CREATE
And currentData = null

Given item with externalKey "kaust-ms-cs" (exists)
When processed
Then operation = UPDATE
And currentData = current database values
```

### AC6: Batch Size Limit
```gherkin
Given ingest with 101 items (over limit of 100)
When processed
Then response is 400: "Maximum 100 items per batch"
```

### AC7: Invalid Entity Rejected
```gherkin
Given item with entity = "INVALID_TYPE"
When processed
Then response is 400: "Invalid entity type: INVALID_TYPE"
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/worker/ingest/route.ts`
- [ ] `src/lib/ingest.ts` — Ingest processing logic
- [ ] `src/lib/snapshot.ts` — Current data snapshot

### Data Model (from schema.prisma)
- **IngestBatch**: workerId, jobId, idempotencyKey, payloadHash, createdAt
- **ReviewItem**: batchId, entity, operation, externalKey, proposedData, currentData, status

### Idempotency Logic
```typescript
const existing = await prisma.ingestBatch.findUnique({
  where: { workerId_idempotencyKey: { workerId, idempotencyKey } }
});

if (existing) {
  if (existing.payloadHash !== computeHash(body)) {
    throw new ConflictError('Idempotency key reused with different payload');
  }
  return existing; // Return cached response
}
```

## 🚫 Out of Scope
- Partial batch processing (all-or-nothing)
- Schema validation of proposedData
- Direct writes (all go to review)

## 🧪 Test Plan
- [ ] Integration tests for ingest flow
- [ ] Integration tests for idempotency
- [ ] Integration tests for create vs update detection
- [ ] Security test: HMAC required

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P1`, `area-worker`, `area-api`, `security`
