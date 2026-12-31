---
title: "Document status workflow"
labels: ["feature", "mvp-2", "priority-P2", "area-pm", "area-ui"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.5 Checklist Dokumen
- **Requirement ID**: FR-006a
- **MVP Phase**: MVP 2
- **Dependencies**: #020 (Document CRUD)

## 🎯 User Story
As an **Owner**,
I want clear status workflow for documents,
So that I know what step each document is in.

## 📝 Description
Enhance document UI with visual status workflow, quick status buttons, and progress tracking per category.

## ✅ Acceptance Criteria

### AC1: Status Workflow Display
```gherkin
Given document is IN_PROGRESS
When I view document
Then status badge shows "In Progress" with blue color
And workflow progress shows: ✓ Not Started → ● In Progress → ○ Draft Ready → ○ Submitted → ○ Verified
```

### AC2: Quick Status Actions
```gherkin
Given document is DRAFT_READY
When I view document card
Then quick action buttons show: "Mark Submitted", "Back to In Progress"
When I click "Mark Submitted"
Then status updates to SUBMITTED
```

### AC3: Status Colors
```gherkin
Given documents in various statuses
When displayed
Then status badges use colors:
  - NOT_STARTED: gray
  - IN_PROGRESS: blue
  - DRAFT_READY: yellow
  - SUBMITTED: purple
  - VERIFIED: green
```

### AC4: Category Progress
```gherkin
Given 3 SOP documents: 1 VERIFIED, 1 SUBMITTED, 1 NOT_STARTED
When I view documents page
Then SOP category shows "2/3 complete (67%)"
Note: VERIFIED and SUBMITTED count as "complete"
```

### AC5: Filter by Status
```gherkin
Given 15 documents in various statuses
When I filter by status "In Progress"
Then only IN_PROGRESS documents are shown
```

### AC6: Overdue Highlight
```gherkin
Given document has targetDate in the past and status != VERIFIED
When displayed
Then document card shows red "Overdue" badge
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/components/documents/StatusWorkflow.tsx`
- [ ] `src/components/documents/StatusBadge.tsx`
- [ ] `src/components/documents/QuickStatusActions.tsx`

### Files to Modify
- [ ] `src/app/(app)/documents/page.tsx` — Add filters
- [ ] `src/components/documents/DocumentCard.tsx` — Enhance display

## 🚫 Out of Scope
- Document review workflow with multiple approvers
- Status change notifications
- Automatic status updates

## 🧪 Test Plan
- [ ] E2E test for quick status actions
- [ ] E2E test for filter by status
- [ ] E2E test for overdue highlighting

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P2`, `area-pm`, `area-ui`
