---
title: "[Epic] Project Management (Goals, Tasks, Kanban)"
labels: ["epic", "mvp-2", "area-pm"]
milestone: "MVP 2"
---

## 📋 Epic Reference
- **PRD Section**: 4.3 Project Management
- **MVP Phase**: MVP 2
- **Epic Owner**: Owner

## 🎯 Epic Summary

Implement the project management system: goals with milestones, tasks with status tracking, Kanban board with drag-and-drop, and Gantt/timeline view with dependencies. Tasks can be linked to deadlines for automatic deadline-driven planning.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-004a | Goals with milestones and progress | P1 |
| FR-004b | Kanban board with status columns | P1 |
| FR-004c | Drag-and-drop task movement | P1 |
| FR-004d | Kanban filter by milestone/application/module | P2 |
| FR-004e | Timeline/Gantt view with dependencies | P2 |
| FR-004f | Task-deadline linking | P2 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #011 — Goals and milestones CRUD
- [ ] #012 — Tasks CRUD with status and priority
- [ ] #013 — Kanban board with drag-and-drop

### Should Have (P2)
- [ ] #014 — Kanban filtering by milestone/application
- [ ] #015 — Gantt/timeline view with dependencies
- [ ] #024 — Link tasks to deadlines

### Nice to Have (P3)
- [ ] #016 — Task dependency management

## ✅ Epic Definition of Done

- [ ] All P1 stories merged
- [ ] Goals show milestones with progress percentage
- [ ] Tasks have status (Backlog → Done), priority (P1-P4)
- [ ] Kanban drag-and-drop updates status and persists
- [ ] Gantt shows task bars with correct date ranges
- [ ] Tasks linked to deadlines appear near deadline in views

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/goals/page.tsx` — Goals & milestones
- `src/app/(app)/tasks/board/page.tsx` — Kanban
- `src/app/(app)/tasks/timeline/page.tsx` — Gantt

### Key Data Models
- `Goal` — title, description, targetDate, status
- `Milestone` — goalId, title, dueDate, status
- `Task` — status (enum), priority (enum), startDate, dueDate, position
- `TaskDependency` — taskId, dependsOnId

### Integration Points
- Tasks can link to Application, PrepModule, Deadline
- Kanban position for ordering within columns

## 🚫 Explicit Non-Goals
- Resource allocation
- Time tracking (beyond study sessions in MVP 3)
- Multiple assignees (single-user app)
- Calendar sync (post-MVP)

## 📊 Success Metrics
- Drag-and-drop feels responsive (< 100ms feedback)
- Task status persists correctly after page refresh
- Dependencies render as lines in Gantt view

## 🏷️ Labels
`epic`, `mvp-2`, `area-pm`
