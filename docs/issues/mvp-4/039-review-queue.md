---
title: "Review queue UI with diff view"
labels: ["feature", "mvp-4", "priority-P1", "area-worker", "area-ui"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue
- **Requirement ID**: FR-010e
- **MVP Phase**: MVP 4
- **Dependencies**: #038 (Worker ingest)

## 🎯 User Story
As an **Owner**,
I want to review pending data from workers,
So that I can approve or reject changes before they go live.

## 📝 Description
Build review queue UI showing pending ReviewItems with diff view comparing proposed data against current data.

## ✅ Acceptance Criteria

### AC1: Review Queue Page
```gherkin
Given 15 ReviewItems with status PENDING_REVIEW
When I visit /review
Then 15 items are listed
And each shows: entity type, external key, operation, proposed summary
```

### AC2: Filter by Entity
```gherkin
Given items for PROGRAM, SCHOLARSHIP, DEADLINE
When I filter by entity "PROGRAM"
Then only PROGRAM items are shown
```

### AC3: Filter by Status
```gherkin
Given items with PENDING_REVIEW, APPROVED, REJECTED
When I filter by "Pending" (default)
Then only PENDING_REVIEW items are shown
```

### AC4: Diff View for Update
```gherkin
Given ReviewItem for existing program with:
  - currentData: { name: "AI Program", stipend: "$30,000" }
  - proposedData: { name: "AI Program", stipend: "$35,000" }
When I view the item
Then diff shows:
  - name: "AI Program" (unchanged)
  - stipend: "$30,000" → "$35,000" (changed, highlighted)
```

### AC5: Create View (No Diff)
```gherkin
Given ReviewItem with operation = CREATE
When I view the item
Then proposedData is shown without diff
And label shows "New record"
```

### AC6: Expandable Detail
```gherkin
Given ReviewItem in queue
When I click to expand
Then full proposed data is shown
And full current data is shown (if exists)
And diff highlights all changed fields
```

### AC7: Batch Selection
```gherkin
Given I am viewing review queue
When I select checkbox on 5 items
Then "Approve Selected (5)" button appears
And "Reject Selected (5)" button appears
```

### AC8: Link to Source Job
```gherkin
Given ReviewItem is from job "Research Australian AI"
When I view item detail
Then link shows "From job: Research Australian AI"
When I click link
Then I navigate to job detail page
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/review/page.tsx`
- [ ] `src/components/review/ReviewQueue.tsx`
- [ ] `src/components/review/ReviewItem.tsx`
- [ ] `src/components/review/DiffView.tsx`
- [ ] `src/lib/diff.ts` — Object diff logic

### Diff Logic
```typescript
interface FieldDiff {
  field: string;
  current: any;
  proposed: any;
  changed: boolean;
}

function computeDiff(current: object | null, proposed: object): FieldDiff[] {
  // Compare all fields, return list with change status
}
```

## 🚫 Out of Scope
- Inline editing in diff view
- JSON Schema validation display
- Review assignment to users

## 🧪 Test Plan
- [ ] Unit tests for diff computation
- [ ] E2E test for queue display
- [ ] E2E test for filtering

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P1`, `area-worker`, `area-ui`
