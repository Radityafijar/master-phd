---
title: "Worker job polling endpoint"
labels: ["feature", "mvp-4", "priority-P1", "area-worker", "area-api"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue
- **Requirement ID**: FR-010b
- **MVP Phase**: MVP 4
- **Dependencies**: #034 (HMAC verification), #035 (Research jobs)

## 🎯 User Story
As a **worker client**,
I want to poll for available jobs,
So that I can discover work to process.

## 📝 Description
Implement worker-facing endpoint to list available (QUEUED) jobs. Protected by HMAC authentication.

## ✅ Acceptance Criteria

### AC1: Poll for Jobs
```gherkin
Given 5 jobs with status QUEUED
When worker calls GET /api/worker/jobs with valid HMAC headers
Then response includes list of queued jobs:
  [
    { "id": "...", "title": "...", "targetType": "PROGRAM", "createdAt": "..." },
    ...
  ]
```

### AC2: Empty Queue
```gherkin
Given no jobs with status QUEUED
When worker polls for jobs
Then response is empty array: []
```

### AC3: Filter by Target Type
```gherkin
Given jobs targeting PROGRAM, SCHOLARSHIP, UNIVERSITY
When worker calls GET /api/worker/jobs?targetType=PROGRAM
Then only PROGRAM jobs are returned
```

### AC4: Pagination
```gherkin
Given 50 queued jobs
When worker calls GET /api/worker/jobs?limit=10
Then 10 jobs are returned
And response includes "hasMore": true
And includes cursor for next page
```

### AC5: Authentication Required
```gherkin
Given request without HMAC headers
When calling GET /api/worker/jobs
Then response is 401 Unauthorized
```

### AC6: Job Details Not Exposed
```gherkin
Given job has instructions field
When listed in polling response
Then instructions are NOT included (only id, title, targetType, createdAt)
Note: Worker must claim job to see full details
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/worker/jobs/route.ts`

### Response Format
```typescript
interface JobListResponse {
  jobs: Array<{
    id: string;
    title: string;
    targetType: string;
    createdAt: string;
  }>;
  hasMore: boolean;
  cursor?: string;
}
```

### Query
```sql
SELECT id, title, target_type, created_at
FROM ResearchJob
WHERE status = 'QUEUED'
ORDER BY created_at ASC
LIMIT $limit
```

## 🚫 Out of Scope
- Job priority ordering
- Worker-specific job filtering
- Long polling / webhooks

## 🧪 Test Plan
- [ ] Integration tests for polling endpoint
- [ ] Integration tests for pagination
- [ ] Security test: requires HMAC auth

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P1`, `area-worker`, `area-api`
