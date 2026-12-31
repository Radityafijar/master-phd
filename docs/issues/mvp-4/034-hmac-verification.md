---
title: "HMAC signature verification middleware"
labels: ["feature", "mvp-4", "priority-P1", "area-worker", "area-api", "security"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 8. Keamanan API Ingest
- **Requirement ID**: SEC-001a, SEC-001b, SEC-001c
- **MVP Phase**: MVP 4
- **Dependencies**: #033 (Worker client)

## 🎯 User Story
As an **API consumer**,
I want secure HMAC authentication,
So that only authorized workers can submit data.

## 📝 Description
Implement HMAC-SHA256 signature verification for worker API endpoints. Validate timestamp (5-minute window), prevent nonce replay, and reject invalid signatures.

## ✅ Acceptance Criteria

### AC1: Valid Signature Accepted
```gherkin
Given worker client with keyId "wk_abc123" and hmacSecret
When I POST /api/worker/ingest with headers:
  X-Key-Id: wk_abc123
  X-Timestamp: 2027-01-05T10:00:00Z
  X-Nonce: unique-nonce-123
  X-Signature: <HMAC-SHA256 of body + timestamp + nonce>
Then request is accepted
And processing continues
```

### AC2: Invalid Signature Rejected
```gherkin
Given request with wrong X-Signature
When processed by middleware
Then response is 401 with {"error": "Invalid signature"}
And response time < 100ms (timing-safe comparison)
```

### AC3: Missing Headers Rejected
```gherkin
Given request without X-Key-Id header
When processed by middleware
Then response is 401 with {"error": "Missing required header: X-Key-Id"}
```

### AC4: Expired Timestamp Rejected
```gherkin
Given request with X-Timestamp older than 5 minutes
When processed by middleware
Then response is 401 with {"error": "Request timestamp expired"}
```

### AC5: Future Timestamp Rejected
```gherkin
Given request with X-Timestamp > 5 minutes in future
When processed by middleware
Then response is 401 with {"error": "Request timestamp in future"}
```

### AC6: Nonce Replay Rejected
```gherkin
Given request with nonce "nonce-123" was already processed
When new request uses same nonce
Then response is 401 with {"error": "Nonce already used"}
And RequestNonce record prevents replay
```

### AC7: Inactive Client Rejected
```gherkin
Given worker client is deactivated (active = false)
When request uses that keyId
Then response is 401 with {"error": "Worker client inactive"}
```

### AC8: Signature Computation
```gherkin
Given signature verification
When computing expected signature
Then: signature = HMAC-SHA256(hmacSecret, timestamp + nonce + bodyHash)
Where bodyHash = SHA256(request body)
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/lib/hmac.ts` — HMAC verification logic
- [ ] `src/middleware/worker-auth.ts` — Middleware for worker routes

### Data Model
- **RequestNonce**: keyId, nonce (unique together), createdAt

### Nonce Cleanup
```sql
-- Periodic cleanup of old nonces (older than 10 minutes)
DELETE FROM RequestNonce WHERE createdAt < NOW() - INTERVAL '10 minutes'
```

### Signature Algorithm
```typescript
import { createHmac, timingSafeEqual } from 'crypto';

function verifySignature(
  secret: string,
  timestamp: string,
  nonce: string,
  body: string,
  signature: string
): boolean {
  const payload = timestamp + nonce + sha256(body);
  const expected = createHmac('sha256', secret).update(payload).digest('hex');
  return timingSafeEqual(Buffer.from(expected), Buffer.from(signature));
}
```

## 🚫 Out of Scope
- API key rotation during active requests
- IP allowlisting
- Request signing for responses

## 🧪 Test Plan
- [ ] Unit tests for HMAC computation
- [ ] Unit tests for timestamp validation
- [ ] Integration tests for nonce replay prevention
- [ ] Security test: timing-safe comparison

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P1`, `area-worker`, `area-api`, `security`
