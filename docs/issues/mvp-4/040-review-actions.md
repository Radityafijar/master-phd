---
title: "Review approve/reject/edit actions"
labels: ["feature", "mvp-4", "priority-P1", "area-worker"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue
- **Requirement ID**: FR-010f, FR-010g, FR-010h
- **MVP Phase**: MVP 4
- **Dependencies**: #039 (Review queue UI)

## 🎯 User Story
As an **Owner**,
I want to approve, reject, or edit & approve review items,
So that I control what data goes live.

## 📝 Description
Implement approve (writes to live table), reject (with note), and edit & approve (modify proposed data before approving) actions.

## ✅ Acceptance Criteria

### AC1: Approve Item
```gherkin
Given ReviewItem for new program with status PENDING_REVIEW
When I click "Approve"
Then:
  - Program record is created from proposedData
  - ReviewItem status changes to APPROVED
  - AuditLog entry is created: action=APPROVE, entity=PROGRAM
```

### AC2: Approve Update
```gherkin
Given ReviewItem for existing program with operation UPDATE
When I click "Approve"
Then:
  - Program record is updated with proposedData
  - Previous values are preserved in AuditLog.before
  - New values are stored in AuditLog.after
```

### AC3: Reject with Note
```gherkin
Given ReviewItem with status PENDING_REVIEW
When I click "Reject" and enter note "Data quality issues"
Then:
  - ReviewItem status changes to REJECTED
  - ReviewItem.rejectNote = "Data quality issues"
  - No changes to live data
  - AuditLog entry with action=REJECT
```

### AC4: Edit & Approve
```gherkin
Given ReviewItem with proposedData { name: "AI Program", stipend: "30000" }
When I click "Edit & Approve"
Then modal opens with editable form pre-filled with proposedData
When I change stipend to "35000" and save
Then:
  - Program is created/updated with edited data
  - ReviewItem status = APPROVED
  - AuditLog shows edited values
```

### AC5: Batch Approve
```gherkin
Given 5 items selected in review queue
When I click "Approve Selected"
Then all 5 items are approved in single transaction
And 5 AuditLog entries are created
```

### AC6: Batch Reject
```gherkin
Given 3 items selected
When I click "Reject Selected" and enter common note
Then all 3 items are rejected with same note
```

### AC7: Approve Validation
```gherkin
Given ReviewItem with invalid proposedData (e.g., missing required field)
When I click "Approve"
Then error shows: "Cannot approve: missing required field 'name'"
And item stays PENDING_REVIEW
```

### AC8: Superseded Detection
```gherkin
Given ReviewItem for program "kaust-ms-cs"
And another item for same program was just approved
When I try to approve this older item
Then warning shows: "Data has been updated since this item was submitted"
And I can choose to: View diff, Approve anyway, Skip
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/internal/review-items/[id]/approve/route.ts`
- [ ] `src/app/api/internal/review-items/[id]/reject/route.ts`
- [ ] `src/app/api/internal/review-items/batch/route.ts`
- [ ] `src/lib/review-actions.ts` — Action logic
- [ ] `src/components/review/EditApproveModal.tsx`

### Transaction Logic (Approve)
```typescript
await prisma.$transaction(async (tx) => {
  // 1. Create/update live entity
  const entity = await upsertEntity(tx, reviewItem);
  
  // 2. Update ReviewItem status
  await tx.reviewItem.update({ 
    where: { id }, 
    data: { status: 'APPROVED' } 
  });
  
  // 3. Create AuditLog
  await tx.auditLog.create({
    data: {
      actorType: 'OWNER',
      actorId: userId,
      action: 'APPROVE',
      entity: reviewItem.entity,
      entityKey: reviewItem.externalKey,
      before: reviewItem.currentData,
      after: reviewItem.proposedData,
      source: 'REVIEW_QUEUE'
    }
  });
});
```

## 🚫 Out of Scope
- Partial approval (approve some fields, reject others)
- Multi-level approval workflow
- Auto-approval rules

## 🧪 Test Plan
- [ ] Integration tests for approve flow
- [ ] Integration tests for reject flow
- [ ] Integration tests for edit & approve
- [ ] E2E test for batch actions

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P1`, `area-worker`
