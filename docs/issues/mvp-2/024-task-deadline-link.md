---
title: "Link tasks to deadlines"
labels: ["feature", "mvp-2", "priority-P2", "area-pm"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.3 Project Management
- **Requirement ID**: FR-004f
- **MVP Phase**: MVP 2
- **Dependencies**: #012 (Tasks CRUD), #008 (Deadlines)

## 🎯 User Story
As an **Owner**,
I want to link tasks to application deadlines,
So that my tasks are organized around deadline-driven planning.

## 📝 Description
Enable linking tasks to Deadlines. Tasks linked to deadlines appear in deadline detail view and can be auto-suggested based on deadline date.

## ✅ Acceptance Criteria

### AC1: Link Task to Deadline
```gherkin
Given task exists and deadline "KAUST Application" exists
When I edit task and select deadline from dropdown
Then task.deadlineId is set
And task appears in deadline detail "Related Tasks"
```

### AC2: Deadline Dropdown
```gherkin
Given I am creating/editing a task
When I open deadline selector
Then upcoming deadlines are shown
And sorted by date (soonest first)
And past deadlines are grayed out but selectable
```

### AC3: Related Tasks in Deadline View
```gherkin
Given deadline has 3 linked tasks
When I view /deadlines/[id]
Then "Related Tasks" section shows 3 tasks
And each shows: title, status, priority
```

### AC4: Due Date Suggestion
```gherkin
Given I link task to deadline dated 2027-01-15
When task.dueDate is null
Then suggestion appears: "Set due date to 2027-01-14 (day before deadline)?"
When I accept
Then task.dueDate is set to 2027-01-14
```

### AC5: Unlink Task
```gherkin
Given task is linked to deadline
When I edit task and clear deadline selection
Then task.deadlineId is set to null
And task no longer appears in deadline detail
```

### AC6: Deadline Badge on Task
```gherkin
Given task is linked to deadline "KAUST Application - Jan 15"
When task appears in Kanban/list
Then badge shows "📅 KAUST (Jan 15)"
```

## 🔧 Technical Scope

### Files to Modify
- [ ] `src/components/tasks/TaskForm.tsx` — Add deadline selector
- [ ] `src/components/tasks/TaskCard.tsx` — Add deadline badge
- [ ] `src/app/(app)/deadlines/[id]/page.tsx` — Add related tasks section

### Files to Create
- [ ] `src/components/deadlines/RelatedTasks.tsx`

### Data Model
Task.deadlineId (FK to Deadline) — already in schema

## 🚫 Out of Scope
- Automatic task creation from deadlines
- Deadline-based task grouping in Kanban
- Task templates per deadline type

## 🧪 Test Plan
- [ ] E2E test for linking task to deadline
- [ ] E2E test for deadline detail related tasks
- [ ] E2E test for due date suggestion

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P2`, `area-pm`
