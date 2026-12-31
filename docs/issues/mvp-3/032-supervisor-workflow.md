---
title: "Supervisor outreach status workflow"
labels: ["feature", "mvp-3", "priority-P2", "area-prep", "area-ui"]
milestone: "MVP 3"
---

## 📋 Requirement Reference
- **PRD Section**: 4.7 Supervisor Tracker
- **Requirement ID**: FR-008b
- **MVP Phase**: MVP 3
- **Dependencies**: #031 (Supervisor CRUD)

## 🎯 User Story
As an **Owner**,
I want to track outreach status changes with dates,
So that I can manage follow-ups and track response rates.

## 📝 Description
Enhance supervisor workflow with status transitions, date logging, next action planning, and pipeline view.

## ✅ Acceptance Criteria

### AC1: Status Transition
```gherkin
Given supervisor is NOT_CONTACTED
When I click "Mark Email Sent"
Then status changes to EMAIL_SENT
And lastContactAt is set to now
```

### AC2: Status Workflow
```gherkin
Given supervisor outreach workflow
Then valid transitions are:
  - NOT_CONTACTED → EMAIL_SENT
  - EMAIL_SENT → FOLLOW_UP_SENT | REPLIED_POSITIVE | DECLINED
  - FOLLOW_UP_SENT → REPLIED_POSITIVE | DECLINED
  - REPLIED_POSITIVE → INTERVIEW_SCHEDULED | DECLINED
  - INTERVIEW_SCHEDULED → (terminal)
  - DECLINED → (terminal)
```

### AC3: Status Colors
```gherkin
Given supervisor cards
When displayed
Then status badges use colors:
  - NOT_CONTACTED: gray
  - EMAIL_SENT: blue
  - FOLLOW_UP_SENT: purple
  - REPLIED_POSITIVE: green
  - INTERVIEW_SCHEDULED: dark green
  - DECLINED: red
```

### AC4: Next Action Field
```gherkin
Given supervisor is EMAIL_SENT
When I set nextAction = "Follow up if no response by Jan 15"
Then nextAction is saved
And displayed on supervisor card
```

### AC5: Last Contact Date
```gherkin
Given I change status to EMAIL_SENT
Then lastContactAt = now
Given I change status to FOLLOW_UP_SENT
Then lastContactAt updates to now
```

### AC6: Pipeline View
```gherkin
Given I visit /supervisors/pipeline
When page loads
Then supervisors are displayed in Kanban columns by status
And I can drag supervisor to change status
```

### AC7: Overdue Follow-up
```gherkin
Given supervisor is EMAIL_SENT
And lastContactAt is > 14 days ago
When displayed
Then "Follow-up overdue" warning badge appears
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/supervisors/pipeline/page.tsx`
- [ ] `src/components/supervisors/SupervisorPipeline.tsx`
- [ ] `src/components/supervisors/OutreachStatusBadge.tsx`
- [ ] `src/components/supervisors/NextAction.tsx`

### Files to Modify
- [ ] `src/components/supervisors/SupervisorCard.tsx` — Status workflow

### Status Transition Logic
```typescript
const validTransitions = {
  NOT_CONTACTED: ['EMAIL_SENT'],
  EMAIL_SENT: ['FOLLOW_UP_SENT', 'REPLIED_POSITIVE', 'DECLINED'],
  FOLLOW_UP_SENT: ['REPLIED_POSITIVE', 'DECLINED'],
  REPLIED_POSITIVE: ['INTERVIEW_SCHEDULED', 'DECLINED'],
  INTERVIEW_SCHEDULED: [],
  DECLINED: [],
};
```

## 🚫 Out of Scope
- Automatic follow-up reminders
- Email composition assistance
- Outreach templates

## 🧪 Test Plan
- [ ] Unit tests for valid status transitions
- [ ] E2E test for status change workflow
- [ ] E2E test for pipeline view

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-3`, `priority-P2`, `area-prep`, `area-ui`
