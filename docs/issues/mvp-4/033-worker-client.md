---
title: "Worker client management"
labels: ["feature", "mvp-4", "priority-P1", "area-worker", "area-auth"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue
- **Requirement ID**: FR-011c
- **MVP Phase**: MVP 4
- **Dependencies**: #002 (Auth)

## 🎯 User Story
As an **Owner**,
I want to create and manage worker clients,
So that AI research workers can authenticate to submit data.

## 📝 Description
Implement WorkerClient management: create with keyId and hmacSecret, encrypt secret at rest, list active clients, deactivate clients.

## ✅ Acceptance Criteria

### AC1: Create Worker Client
```gherkin
Given I am logged in as Owner
When I POST /api/internal/worker-clients with:
  {
    "name": "Research Worker Alpha",
    "callbackUrl": "https://worker.example.com/callback"
  }
Then worker client is created
And response includes: id, keyId (generated), hmacSecret (shown ONCE)
And hmacSecretEnc is stored (encrypted, not plain text)
```

### AC2: KeyId Generation
```gherkin
Given I create worker client
When keyId is generated
Then keyId format is: "wk_" + 24 random alphanumeric chars
Example: "wk_a1b2c3d4e5f6g7h8i9j0k1l2"
```

### AC3: Secret Encryption
```gherkin
Given worker client is created
When I inspect database
Then hmacSecretEnc is encrypted with APP_ENCRYPTION_KEY
And plain hmacSecret is NOT stored
```

### AC4: List Worker Clients
```gherkin
Given 3 worker clients exist
When I GET /api/internal/worker-clients
Then all 3 are returned
And each shows: id, name, keyId, active, createdAt
But hmacSecret is NOT returned (never shown again)
```

### AC5: Show Secret Once
```gherkin
Given I create worker client
When creation response is returned
Then hmacSecret is shown exactly once
And UI shows warning: "Save this secret now. It won't be shown again."
```

### AC6: Deactivate Client
```gherkin
Given worker client exists
When I PATCH /api/internal/worker-clients/[id] with {"active": false}
Then client is deactivated
And worker API calls with that keyId return 401
```

### AC7: Delete Client
```gherkin
Given worker client exists
When I DELETE /api/internal/worker-clients/[id]
Then client is deleted
And associated RequestNonce records are cleared
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/internal/worker-clients/route.ts`
- [ ] `src/app/api/internal/worker-clients/[id]/route.ts`
- [ ] `src/lib/encryption.ts` — AES encryption for secrets
- [ ] `src/lib/worker-auth.ts` — Key generation

### Data Model (from schema.prisma)
- **WorkerClient**: id, keyId (unique), hmacSecretEnc, name, callbackUrl, active, createdAt

### Environment Variables
- `APP_ENCRYPTION_KEY` — 32-byte AES key for encrypting secrets

### Encryption
```typescript
import { createCipheriv, createDecipheriv, randomBytes } from 'crypto';

function encrypt(text: string, key: Buffer): string {
  const iv = randomBytes(16);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  // ... return iv + encrypted + authTag
}
```

## 🚫 Out of Scope
- Multiple secrets per client
- Secret rotation history
- API rate limiting per client

## 🧪 Test Plan
- [ ] Unit tests for encryption/decryption
- [ ] Integration tests for CRUD operations
- [ ] Security test: secret not logged or returned on list

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P1`, `area-worker`, `area-auth`
