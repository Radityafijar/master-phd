---
title: "Tasks CRUD with status and priority"
labels: ["feature", "mvp-2", "priority-P1", "area-pm"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.3 Project Management
- **Requirement ID**: FR-004b
- **MVP Phase**: MVP 2
- **Dependencies**: #011 (Goals)

## 🎯 User Story
As an **Owner**,
I want to create and manage tasks with status and priority,
So that I can track my to-do items for the application process.

## 📝 Description
Implement CRUD for Tasks with status workflow (BACKLOG → TODO → IN_PROGRESS → REVIEW → DONE), priority levels (P1-P4), and optional links to Goals, Applications, PrepModules, and Deadlines.

## ✅ Acceptance Criteria

### AC1: Create Task
```gherkin
Given I am logged in as Owner
When I POST /api/internal/tasks with:
  {
    "title": "Write KAUST SOP first draft",
    "status": "TODO",
    "priority": "P2",
    "dueDate": "2027-01-05"
  }
Then task is created with given values
And response includes task ID and createdAt
```

### AC2: List Tasks with Filters
```gherkin
Given 20 tasks exist with various statuses
When I GET /api/internal/tasks?status=TODO,IN_PROGRESS
Then only tasks with those statuses are returned
And tasks are sorted by priority (P1 first), then dueDate
```

### AC3: Update Task Status
```gherkin
Given task "Write KAUST SOP" is TODO
When I PATCH /api/internal/tasks/[id] with {"status": "IN_PROGRESS"}
Then task status is IN_PROGRESS
And updatedAt is updated
```

### AC4: Link Task to Deadline
```gherkin
Given task exists and deadline "KAUST Application Deadline" exists
When I PATCH /api/internal/tasks/[id] with {"deadlineId": "[deadline-id]"}
Then task is linked to deadline
And task appears in deadline detail view
```

### AC5: Priority Levels
```gherkin
Given I create tasks with priorities P1, P2, P3, P4
When I view tasks
Then P1 (Critical) shows red indicator
And P2 (High) shows orange indicator
And P3 (Medium) shows yellow indicator
And P4 (Low) shows gray indicator
```

### AC6: Delete Task
```gherkin
Given task exists
When I DELETE /api/internal/tasks/[id]
Then task is soft-deleted (or hard-deleted per design)
And task no longer appears in list
```

### AC7: Viewer Read-Only
```gherkin
Given I am logged in as Viewer
When I GET /api/internal/tasks
Then tasks are returned
When I try to POST/PATCH/DELETE
Then response is 403 Forbidden
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/tasks/page.tsx` — Tasks list page
- [ ] `src/app/api/internal/tasks/route.ts`
- [ ] `src/app/api/internal/tasks/[id]/route.ts`
- [ ] `src/components/tasks/TaskCard.tsx`
- [ ] `src/components/tasks/TaskForm.tsx`
- [ ] `src/components/tasks/PriorityBadge.tsx`
- [ ] `src/components/tasks/StatusBadge.tsx`

### Data Model (from schema.prisma)
- **Task**: title, description, status (enum), priority (enum), dueDate, startDate, position, goalId?, applicationId?, prepModuleId?, deadlineId?

### Status Enum
- BACKLOG, TODO, IN_PROGRESS, REVIEW, DONE

### Priority Enum
- P1 (Critical), P2 (High), P3 (Medium), P4 (Low)

## 🚫 Out of Scope
- Task dependencies (separate issue #016)
- Kanban board view (separate issue #013)
- Recurring tasks
- Task comments

## 🧪 Test Plan
- [ ] Unit tests for status transitions
- [ ] Integration tests for CRUD with relations
- [ ] E2E test for task creation flow

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P1`, `area-pm`
