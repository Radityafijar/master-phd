---
title: "Worker job claim with lease"
labels: ["feature", "mvp-4", "priority-P2", "area-worker", "area-api"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue
- **Requirement ID**: FR-010c
- **MVP Phase**: MVP 4
- **Dependencies**: #036 (Job polling)

## 🎯 User Story
As a **worker client**,
I want to claim a job with a lease,
So that only I work on it and it auto-releases if I fail.

## 📝 Description
Implement job claiming with lease mechanism. Worker claims job, gets lease duration, job status changes to IN_PROGRESS. Lease auto-expires if not renewed or completed.

## ✅ Acceptance Criteria

### AC1: Claim Job
```gherkin
Given job "Research Australian AI" is QUEUED
When worker calls POST /api/worker/jobs/[id]/claim with valid HMAC
Then job status changes to IN_PROGRESS
And response includes:
  {
    "job": { full job details with instructions },
    "leaseId": "lease_abc123",
    "leaseExpiresAt": "2027-01-05T10:30:00Z"
  }
```

### AC2: Default Lease Duration
```gherkin
Given worker claims job without specifying duration
When lease is created
Then lease duration is 30 minutes
And leaseExpiresAt = now + 30 minutes
```

### AC3: Custom Lease Duration
```gherkin
Given worker claims job with {"leaseDurationMin": 60}
When lease is created
Then lease duration is 60 minutes
Maximum allowed: 120 minutes
```

### AC4: Already Claimed Job
```gherkin
Given job is IN_PROGRESS with active lease
When another worker tries to claim it
Then response is 409 Conflict: "Job already claimed"
```

### AC5: Lease Expiry Auto-Release
```gherkin
Given job has lease expiring at 10:30
When current time is 10:31
When any worker polls for jobs
Then job status returns to QUEUED (lease expired)
And job appears in poll results again
```

### AC6: Renew Lease
```gherkin
Given worker has active lease on job
When worker calls POST /api/worker/jobs/[id]/renew with leaseId
Then leaseExpiresAt is extended by 30 minutes from now
```

### AC7: Complete Job
```gherkin
Given worker has active lease on job
When worker calls POST /api/worker/jobs/[id]/complete with leaseId
Then job status changes to COMPLETED
And lease is released
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/worker/jobs/[id]/claim/route.ts`
- [ ] `src/app/api/worker/jobs/[id]/renew/route.ts`
- [ ] `src/app/api/worker/jobs/[id]/complete/route.ts`
- [ ] `src/lib/job-lease.ts` — Lease management

### Data Model Extension
Add to ResearchJob or create Lease model:
```prisma
model ResearchJob {
  // existing fields...
  claimedById String? // WorkerClient id
  leaseId     String?
  leaseExpiresAt DateTime?
}
```

### Lease Cleanup Query
```sql
-- Run periodically or on poll
UPDATE ResearchJob
SET status = 'QUEUED', claimed_by_id = NULL, lease_id = NULL, lease_expires_at = NULL
WHERE status = 'IN_PROGRESS'
  AND lease_expires_at < NOW()
```

## 🚫 Out of Scope
- Lease transfer between workers
- Partial job completion
- Job progress reporting

## 🧪 Test Plan
- [ ] Integration tests for claim flow
- [ ] Integration tests for lease expiry
- [ ] Integration tests for double-claim prevention

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P2`, `area-worker`, `area-api`
