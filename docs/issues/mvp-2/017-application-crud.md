---
title: "Application CRUD and stage management"
labels: ["feature", "mvp-2", "priority-P1", "area-programs"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.4 Pipeline Aplikasi per Program
- **Requirement ID**: FR-005a
- **MVP Phase**: MVP 2
- **Dependencies**: #004 (Programs list)

## 🎯 User Story
As an **Owner**,
I want to create and manage applications with stage tracking,
So that I can track my progress on each program application.

## 📝 Description
Implement Application CRUD with stage workflow. Each stage change creates an ApplicationStageEvent for history. Stages: RESEARCHING → SHORTLISTED → PREPARING → READY_TO_SUBMIT → SUBMITTED → INTERVIEW → OFFER|WAITLISTED|REJECTED → ACCEPTED|DECLINED|WITHDRAWN.

## ✅ Acceptance Criteria

### AC1: Create Application
```gherkin
Given program "KAUST MS CS" exists
When I POST /api/internal/applications with:
  {
    "programId": "[kaust-id]",
    "intake": "Fall 2027",
    "fundingPlan": "Fellowship"
  }
Then application is created with stage = RESEARCHING
And ApplicationStageEvent is created: fromStage=null, toStage=RESEARCHING
```

### AC2: List Applications
```gherkin
Given 8 applications exist
When I GET /api/internal/applications
Then all 8 are returned
And each includes: programId, program name, stage, intake, fundingPlan
```

### AC3: Update Stage
```gherkin
Given application is PREPARING
When I PATCH /api/internal/applications/[id] with {"stage": "READY_TO_SUBMIT"}
Then application stage is READY_TO_SUBMIT
And ApplicationStageEvent is created: fromStage=PREPARING, toStage=READY_TO_SUBMIT, changedAt=now
```

### AC4: Stage Event with Note
```gherkin
Given I update stage with {"stage": "SUBMITTED", "stageNote": "Submitted via portal"}
Then ApplicationStageEvent includes note = "Submitted via portal"
```

### AC5: Terminal Stage Check
```gherkin
Given application is ACCEPTED
When I try to change stage to REJECTED
Then request fails with 400 "Cannot change stage from terminal state"
```

### AC6: Get Application Detail
```gherkin
Given application exists with 3 stage events
When I GET /api/internal/applications/[id]
Then response includes full application details
And includes stageHistory array with 3 events
```

### AC7: Delete Application
```gherkin
Given application exists with stage events
When I DELETE /api/internal/applications/[id]
Then application is deleted
And all ApplicationStageEvents are cascade deleted
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/internal/applications/route.ts`
- [ ] `src/app/api/internal/applications/[id]/route.ts`
- [ ] `src/lib/application-stages.ts` — Stage transition logic

### Data Model (from schema.prisma)
- **Application**: programId, intake, stage (enum), fundingPlan
- **ApplicationStageEvent**: applicationId, fromStage, toStage, note, changedAt

### Stage Enum
RESEARCHING, SHORTLISTED, PREPARING, READY_TO_SUBMIT, SUBMITTED, INTERVIEW, OFFER, WAITLISTED, REJECTED, ACCEPTED, DECLINED, WITHDRAWN

### Valid Stage Transitions
- RESEARCHING → SHORTLISTED → PREPARING → READY_TO_SUBMIT → SUBMITTED
- SUBMITTED → INTERVIEW → OFFER | WAITLISTED | REJECTED
- OFFER → ACCEPTED | DECLINED
- Any → WITHDRAWN (special case)

## 🚫 Out of Scope
- Application templates
- Document attachment (linked via Documents feature)
- Application scoring/ranking

## 🧪 Test Plan
- [ ] Unit tests for valid stage transitions
- [ ] Integration tests for CRUD with stage events
- [ ] E2E test for stage change flow

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P1`, `area-programs`
