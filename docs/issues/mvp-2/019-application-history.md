---
title: "Application stage history tracking"
labels: ["feature", "mvp-2", "priority-P2", "area-programs", "area-ui"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.4 Pipeline Aplikasi per Program
- **Requirement ID**: FR-005b
- **MVP Phase**: MVP 2
- **Dependencies**: #017 (Application CRUD)

## 🎯 User Story
As an **Owner or Viewer**,
I want to view the stage history of an application,
So that I can see how the application progressed through stages.

## 📝 Description
Build application detail page showing full stage history timeline. Each event shows: fromStage, toStage, changedAt, note.

## ✅ Acceptance Criteria

### AC1: Application Detail Page
```gherkin
Given application exists for "KAUST MS CS"
When I visit /applications/[id]
Then I see application details:
  - Program name, university
  - Current stage badge
  - Intake, funding plan
  - Stage history timeline
```

### AC2: Stage History Timeline
```gherkin
Given application has 5 stage events
When I view detail page
Then timeline shows 5 events in reverse chronological order
And each shows: stage change (e.g., "Preparing → Ready to Submit"), date/time
And events with notes show the note text
```

### AC3: Timeline Visualization
```gherkin
Given I view stage history
When displayed
Then events are connected with vertical line
And each event has dot/icon colored by stage
And current stage is highlighted
```

### AC4: Edit Application (Owner)
```gherkin
Given I am logged in as Owner
When I view application detail
Then "Edit" button is visible
When I click it
Then modal opens to edit intake, fundingPlan
But stage is changed via stage selector, not form
```

### AC5: Stage Transition Button (Owner)
```gherkin
Given application is PREPARING
When I click "Advance Stage" button
Then dropdown shows valid next stages: Ready to Submit
When I select and optionally add note
Then stage changes and event is created
```

### AC6: Viewer Read-Only
```gherkin
Given I am logged in as Viewer
When I view application detail
Then Edit and Advance Stage buttons are NOT visible
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/applications/[id]/page.tsx`
- [ ] `src/components/applications/ApplicationDetail.tsx`
- [ ] `src/components/applications/StageHistory.tsx`
- [ ] `src/components/applications/StageTransitionButton.tsx`

### Data Model
- **ApplicationStageEvent**: fromStage, toStage, note, changedAt

## 🚫 Out of Scope
- Linked documents display (Documents feature)
- Linked tasks display
- Stage analytics per application

## 🧪 Test Plan
- [ ] E2E test for history timeline rendering
- [ ] E2E test for stage advancement
- [ ] E2E test for Viewer access restrictions

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P2`, `area-programs`, `area-ui`
