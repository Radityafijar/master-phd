---
title: "Audit log tracking"
labels: ["feature", "mvp-4", "priority-P2", "area-worker", "area-ui"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.9 Research Jobs & Review Queue
- **Requirement ID**: FR-010f (implicit audit requirement)
- **MVP Phase**: MVP 4
- **Dependencies**: #040 (Review actions)

## 🎯 User Story
As an **Owner**,
I want to view audit log of all data changes,
So that I can track who changed what and when.

## 📝 Description
Build audit log view showing all changes: manual edits, review approvals/rejections, and system changes. Each entry shows actor, action, entity, before/after, timestamp.

## ✅ Acceptance Criteria

### AC1: Audit Log Page
```gherkin
Given I visit /audit
When page loads
Then audit entries are listed in reverse chronological order
And each shows: timestamp, actor, action, entity summary
```

### AC2: Entry Detail
```gherkin
Given audit entry for program update
When I expand the entry
Then I see:
  - Full before/after JSON
  - Diff highlighting changes
  - Source (manual, review queue, worker)
```

### AC3: Filter by Action
```gherkin
Given audit entries with various actions
When I filter by action "APPROVE"
Then only approval entries are shown
```

### AC4: Filter by Entity
```gherkin
Given entries for PROGRAM, SCHOLARSHIP, DEADLINE
When I filter by entity "PROGRAM"
Then only program-related entries are shown
```

### AC5: Filter by Date Range
```gherkin
Given I select date range Dec 1-7, 2026
When filter is applied
Then only entries within that range are shown
```

### AC6: Filter by Actor
```gherkin
Given entries from Owner and Worker
When I filter by actor "Worker Alpha"
Then only entries from that worker are shown
```

### AC7: Search by Entity Key
```gherkin
Given I search "kaust"
When search is applied
Then entries where entityKey contains "kaust" are shown
```

### AC8: Pagination
```gherkin
Given 500 audit entries
When I view audit log
Then 50 entries are shown per page
And pagination controls allow navigating
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/audit/page.tsx`
- [ ] `src/app/api/internal/audit-log/route.ts`
- [ ] `src/components/audit/AuditLogTable.tsx`
- [ ] `src/components/audit/AuditEntryDetail.tsx`
- [ ] `src/components/audit/AuditFilters.tsx`

### Data Model (from schema.prisma)
- **AuditLog**: actorType (enum), actorId, action (enum), entity, entityKey, before (Json), after (Json), source, createdAt

### Actor Types
- OWNER (user action)
- VIEWER (user action, rare for mutations)
- WORKER (via ingest)
- SYSTEM (automated)

### Actions
- CREATE, UPDATE, DELETE
- APPROVE, REJECT
- IMPORT (seed data)

## 🚫 Out of Scope
- Audit log export
- Retention policies
- Audit log search with full-text

## 🧪 Test Plan
- [ ] Integration tests for audit log API
- [ ] E2E test for filtering
- [ ] E2E test for pagination

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P2`, `area-worker`, `area-ui`
