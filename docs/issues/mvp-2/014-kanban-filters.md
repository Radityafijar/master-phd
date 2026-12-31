---
title: "Kanban filtering by milestone/application"
labels: ["feature", "mvp-2", "priority-P2", "area-pm", "area-ui"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.3 Project Management
- **Requirement ID**: FR-004d
- **MVP Phase**: MVP 2
- **Dependencies**: #013 (Kanban board)

## 🎯 User Story
As an **Owner**,
I want to filter the Kanban board by milestone, application, or prep module,
So that I can focus on tasks for a specific context.

## 📝 Description
Add filter controls to Kanban board to show only tasks linked to a specific Goal/Milestone, Application, or PrepModule. Filters can be combined.

## ✅ Acceptance Criteria

### AC1: Filter by Goal
```gherkin
Given 10 tasks, 4 linked to goal "KAUST Application"
When I select goal filter "KAUST Application"
Then only 4 tasks are shown across all columns
And other columns show "(0)" for empty
```

### AC2: Filter by Application
```gherkin
Given 10 tasks, 3 linked to application for KAUST
When I select application filter "KAUST MS CS"
Then only 3 tasks are shown
```

### AC3: Filter by PrepModule
```gherkin
Given 10 tasks, 2 linked to prep module "IELTS"
When I select prep module filter "IELTS"
Then only 2 tasks are shown
```

### AC4: Combined Filters
```gherkin
Given filter by goal "KAUST" AND priority "P1"
When applied
Then only tasks matching BOTH criteria are shown
```

### AC5: Clear Filters
```gherkin
Given filters are active
When I click "Clear filters"
Then all filters are removed
And all tasks are shown
```

### AC6: Filter Persistence
```gherkin
Given I apply filters
When I navigate away and return to Kanban
Then filters are preserved (via URL params)
```

## 🔧 Technical Scope

### Files to Modify
- [ ] `src/app/(app)/tasks/board/page.tsx` — Add filter params
- [ ] `src/components/kanban/KanbanBoard.tsx` — Filter state

### Files to Create
- [ ] `src/components/kanban/KanbanFilters.tsx`

### Filter Options
- Goal (dropdown of goals)
- Application (dropdown of applications)
- PrepModule (dropdown of modules)
- Priority (multi-select P1-P4)

## 🚫 Out of Scope
- Saved filter presets
- Text search within tasks
- Date range filters

## 🧪 Test Plan
- [ ] E2E test for each filter type
- [ ] E2E test for filter combination
- [ ] E2E test for URL param persistence

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P2`, `area-pm`, `area-ui`
