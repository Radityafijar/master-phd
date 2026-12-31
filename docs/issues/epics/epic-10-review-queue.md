---
title: "[Epic] Review Queue & Audit Log"
labels: ["epic", "mvp-4", "area-worker", "area-ui"]
milestone: "MVP 4"
---

## 📋 Epic Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue
- **MVP Phase**: MVP 4
- **Epic Owner**: Owner

## 🎯 Epic Summary

Build the human review interface: view pending data from workers, see diff of current vs proposed data, approve/reject/edit, and log all actions to audit trail.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-010e | Review queue with diff display | P1 |
| FR-010f | Approve writes to live table + audit log | P1 |
| FR-010g | Reject with note | P1 |
| FR-010h | Edit & Approve | P1 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #039 — Review queue UI with diff view
- [ ] #040 — Review approve/reject/edit actions

### Should Have (P2)
- [ ] #041 — Audit log tracking

## ✅ Epic Definition of Done

- [ ] All P1 stories merged
- [ ] Review queue shows pending items with entity, proposed data
- [ ] Diff view highlights changes (field-level)
- [ ] Approve writes to live table in transaction
- [ ] Reject marks status and stores note
- [ ] Edit & Approve allows modifying proposed data
- [ ] AuditLog records actor, action, before/after, source

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/review/page.tsx` — Review queue
- `src/app/(app)/audit/page.tsx` — Audit log
- `src/lib/review.ts` — Review action handlers

### Key Data Models
- `ReviewItem` — status (PENDING_REVIEW, APPROVED, REJECTED, SUPERSEDED)
- `AuditLog` — actorType, actorId, action, entity, entityKey, before, after

### Integration Points
- Approve updates the target entity (Program, Scholarship, Deadline, etc.)
- All changes go through audit log

## 🚫 Explicit Non-Goals
- Batch approve/reject
- Review assignment to multiple users
- Approval workflows with multiple steps

## 📊 Success Metrics
- Diff view clearly shows what changed
- No data appears live without explicit approval
- Audit log is complete and queryable

## 🏷️ Labels
`epic`, `mvp-4`, `area-worker`, `area-ui`
