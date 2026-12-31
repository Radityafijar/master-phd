---
title: "Kanban board with drag-and-drop"
labels: ["feature", "mvp-2", "priority-P1", "area-pm", "area-ui"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.3 Project Management
- **Requirement ID**: FR-004b, FR-004c
- **MVP Phase**: MVP 2
- **Dependencies**: #012 (Tasks CRUD)

## 🎯 User Story
As an **Owner**,
I want to view tasks on a Kanban board and move them by dragging,
So that I can quickly manage task workflow visually.

## 📝 Description
Build Kanban board with columns for each status. Cards can be dragged between columns (updates status) and within columns (updates position). Optimistic updates with server sync.

## ✅ Acceptance Criteria

### AC1: Columns Rendered
```gherkin
Given I visit /tasks/board
When page loads
Then 5 columns are displayed: Backlog, To Do, In Progress, Review, Done
And each column shows count of tasks
```

### AC2: Tasks in Columns
```gherkin
Given 3 tasks with status TODO and 2 with IN_PROGRESS
When I view Kanban board
Then TODO column shows 3 task cards
And IN_PROGRESS column shows 2 task cards
```

### AC3: Drag Between Columns
```gherkin
Given task "Write SOP" is in TODO column
When I drag it to IN_PROGRESS column
Then card appears in IN_PROGRESS column immediately (optimistic)
And PATCH request is sent to update status
And if request succeeds, position persists
And if request fails, card returns to TODO with error toast
```

### AC4: Reorder Within Column
```gherkin
Given 3 tasks A, B, C in TODO column in that order
When I drag task C to position between A and B
Then order becomes A, C, B
And position values are updated in database
```

### AC5: Task Card Content
```gherkin
Given task with title, priority, dueDate
When displayed as Kanban card
Then card shows: title, priority badge, due date
And overdue dates are highlighted in red
```

### AC6: Create Task from Column
```gherkin
Given I am in TODO column
When I click "+" button at bottom of column
Then task creation modal opens with status=TODO pre-filled
When I save
Then new task appears at bottom of TODO column
```

### AC7: Viewer Cannot Drag
```gherkin
Given I am logged in as Viewer
When I view Kanban board
Then drag handles are not visible
And attempting to drag does nothing
```

### AC8: Mobile Touch Support
```gherkin
Given I am on mobile device
When I long-press a task card
Then drag mode activates
And I can drag to another column
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/tasks/board/page.tsx`
- [ ] `src/components/kanban/KanbanBoard.tsx`
- [ ] `src/components/kanban/KanbanColumn.tsx`
- [ ] `src/components/kanban/KanbanCard.tsx`
- [ ] `src/lib/kanban.ts` — DnD logic

### Dependencies
- `@dnd-kit/core` or `react-beautiful-dnd` for drag-and-drop

### API Endpoints
- `PATCH /api/internal/tasks/[id]` — Update status and position
- `PATCH /api/internal/tasks/reorder` — Batch update positions

## 🚫 Out of Scope
- Kanban WIP limits
- Swimlanes
- Column customization

## 🧪 Test Plan
- [ ] Unit tests for position calculation
- [ ] E2E test for drag-and-drop (using data-testid)
- [ ] E2E test for optimistic update + rollback

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P1`, `area-pm`, `area-ui`
