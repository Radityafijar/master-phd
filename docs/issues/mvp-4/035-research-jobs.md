---
title: "Research jobs CRUD"
labels: ["feature", "mvp-4", "priority-P1", "area-worker"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue
- **Requirement ID**: FR-010a
- **MVP Phase**: MVP 4
- **Dependencies**: #002 (Auth)

## 🎯 User Story
As an **Owner**,
I want to create research jobs for AI workers,
So that workers can discover and process research tasks.

## 📝 Description
Implement ResearchJob CRUD for defining tasks like "Research Australian universities in AI field" with target type, instructions, and status tracking.

## ✅ Acceptance Criteria

### AC1: Create Research Job
```gherkin
Given I am logged in as Owner
When I POST /api/internal/research-jobs with:
  {
    "title": "Research Australian AI Programs",
    "instructions": "Find MS/PhD programs in AI, ML, NLP at Australian universities. Include funding info, deadlines, and requirements.",
    "targetType": "PROGRAM",
    "targetKey": "australia-ai"
  }
Then job is created with status = QUEUED
And response includes job ID
```

### AC2: Job Status Workflow
```gherkin
Given research job exists
Then valid statuses are:
  - QUEUED (initial)
  - IN_PROGRESS (claimed by worker)
  - COMPLETED (results submitted)
  - FAILED (error during processing)
  - CANCELLED (manually cancelled)
```

### AC3: List Research Jobs
```gherkin
Given 10 research jobs exist
When I GET /api/internal/research-jobs
Then all jobs are returned
And each includes: id, title, status, targetType, createdAt
And sorted by createdAt desc
```

### AC4: Filter by Status
```gherkin
Given jobs in various statuses
When I GET /api/internal/research-jobs?status=QUEUED,IN_PROGRESS
Then only jobs with those statuses are returned
```

### AC5: Job Detail
```gherkin
Given research job exists with ingest batches
When I GET /api/internal/research-jobs/[id]
Then response includes:
  - Full job details
  - List of ingest batches
  - Review item counts (pending, approved, rejected)
```

### AC6: Cancel Job
```gherkin
Given job is QUEUED or IN_PROGRESS
When I PATCH /api/internal/research-jobs/[id] with {"status": "CANCELLED"}
Then job status is CANCELLED
And worker lease (if any) is released
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/research-jobs/page.tsx`
- [ ] `src/app/api/internal/research-jobs/route.ts`
- [ ] `src/app/api/internal/research-jobs/[id]/route.ts`
- [ ] `src/components/research-jobs/JobCard.tsx`
- [ ] `src/components/research-jobs/JobForm.tsx`

### Data Model (from schema.prisma)
- **ResearchJob**: title, instructions, targetType (enum), targetKey, status (enum), createdAt

### Target Types (entities worker can submit)
PROGRAM, SCHOLARSHIP, UNIVERSITY, DEADLINE, REQUIREMENT

## 🚫 Out of Scope
- Job scheduling/recurring jobs
- Job priority/ordering
- Worker assignment rules

## 🧪 Test Plan
- [ ] Integration tests for CRUD operations
- [ ] E2E test for job creation flow
- [ ] E2E test for status filtering

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P1`, `area-worker`
