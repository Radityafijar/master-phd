---
title: "Application pipeline Kanban view"
labels: ["feature", "mvp-2", "priority-P1", "area-programs", "area-ui"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.4 Pipeline Aplikasi per Program
- **Requirement ID**: FR-005c
- **MVP Phase**: MVP 2
- **Dependencies**: #017 (Application CRUD), #013 (Kanban pattern)

## 🎯 User Story
As an **Owner or Viewer**,
I want to view applications in a pipeline Kanban view,
So that I can see all applications organized by their current stage.

## 📝 Description
Build Kanban-style pipeline view for applications. Columns represent stages. Cards can be dragged to change stage (creates stage event). Similar pattern to task Kanban.

## ✅ Acceptance Criteria

### AC1: Pipeline Columns
```gherkin
Given I visit /applications
When page loads
Then columns are displayed for: Researching, Shortlisted, Preparing, Ready, Submitted, Interview, Outcome
Note: "Outcome" combines OFFER/WAITLISTED/REJECTED/ACCEPTED/DECLINED/WITHDRAWN
```

### AC2: Application Cards
```gherkin
Given 8 applications exist
When I view pipeline
Then cards are distributed across columns by stage
And each card shows: program name, university, intake, fundingPlan
```

### AC3: Drag to Change Stage
```gherkin
Given application is in "Preparing" column
When I drag it to "Ready" column (Ready to Submit)
Then card moves to new column (optimistic)
And PATCH request updates stage to READY_TO_SUBMIT
And ApplicationStageEvent is created
```

### AC4: Outcome Column Grouping
```gherkin
Given applications in OFFER, REJECTED, ACCEPTED states
When I view pipeline
Then all appear in "Outcome" column
And each card shows outcome badge (Offer, Rejected, Accepted)
```

### AC5: Stage Indicator Colors
```gherkin
Given applications in various stages
When displayed
Then cards have color indicators:
  - OFFER: green
  - ACCEPTED: dark green
  - REJECTED: red
  - WAITLISTED: yellow
  - WITHDRAWN: gray
```

### AC6: Create Application
```gherkin
Given I am Owner
When I click "+" in pipeline header
Then application creation modal opens
When I select a program and save
Then new application appears in Researching column
```

### AC7: Viewer Cannot Drag
```gherkin
Given I am logged in as Viewer
When I view pipeline
Then cards are not draggable
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/applications/page.tsx`
- [ ] `src/components/applications/ApplicationPipeline.tsx`
- [ ] `src/components/applications/ApplicationCard.tsx`
- [ ] `src/components/applications/OutcomeColumn.tsx`

### Reuse from Tasks Kanban
- DnD infrastructure
- Optimistic update pattern

## 🚫 Out of Scope
- Application list view (can add later)
- Pipeline analytics/conversion rates
- Application comparison

## 🧪 Test Plan
- [ ] E2E test for pipeline rendering
- [ ] E2E test for drag-and-drop stage change
- [ ] E2E test for stage event creation

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P1`, `area-programs`, `area-ui`
