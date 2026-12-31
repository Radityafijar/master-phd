---
title: "Gantt/timeline view with dependencies"
labels: ["feature", "mvp-2", "priority-P2", "area-pm", "area-ui"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.3 Project Management
- **Requirement ID**: FR-004e
- **MVP Phase**: MVP 2
- **Dependencies**: #012 (Tasks CRUD), #016 (Task dependencies)

## 🎯 User Story
As an **Owner**,
I want to view tasks in a Gantt/timeline view,
So that I can visualize task durations and dependencies.

## 📝 Description
Build timeline view showing tasks as horizontal bars. Tasks with startDate and dueDate show duration. Dependencies shown as connector lines.

## ✅ Acceptance Criteria

### AC1: Timeline Rendering
```gherkin
Given tasks with startDate and dueDate
When I visit /tasks/timeline
Then tasks are rendered as horizontal bars
And bar length represents duration from start to due date
And bar position represents date on horizontal axis
```

### AC2: Date Axis
```gherkin
Given I view timeline
When page loads
Then horizontal axis shows dates
And current date is marked with vertical line
And default view shows next 3 months
```

### AC3: Task Bar Content
```gherkin
Given task "Write SOP" with priority P2
When displayed on timeline
Then bar shows task title
And bar color reflects priority
And bar is clickable to open task detail
```

### AC4: Dependencies Rendered
```gherkin
Given task B depends on task A (TaskDependency)
When displayed on timeline
Then arrow/line connects end of A to start of B
And arrow direction shows dependency flow
```

### AC5: Zoom Controls
```gherkin
Given I am viewing timeline
When I click "Zoom In"
Then date range narrows (e.g., from 3 months to 1 month)
When I click "Zoom Out"
Then date range widens (e.g., from 3 months to 6 months)
```

### AC6: Tasks Without Dates
```gherkin
Given task has no startDate or dueDate
When timeline is rendered
Then task appears in "Unscheduled" section below timeline
```

### AC7: Mobile Scroll
```gherkin
Given I am on mobile
When I view timeline
Then horizontal scrolling is enabled
And touch gestures work for panning
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/tasks/timeline/page.tsx`
- [ ] `src/components/timeline/GanttChart.tsx`
- [ ] `src/components/timeline/TaskBar.tsx`
- [ ] `src/components/timeline/DependencyLine.tsx`
- [ ] `src/lib/gantt.ts` — Date calculations

### Dependencies
- Consider library: `react-gantt-timeline` or custom SVG/Canvas

### Data Requirements
- Tasks with startDate, dueDate
- TaskDependency relations

## 🚫 Out of Scope
- Inline date editing (drag to resize bars)
- Critical path highlighting
- Resource allocation view
- Export to PDF

## 🧪 Test Plan
- [ ] Unit tests for date positioning calculations
- [ ] E2E test for timeline rendering
- [ ] E2E test for zoom controls

## 📎 Open Questions
- [ ] **[DESIGN]**: Which Gantt library to use, or custom implementation?

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P2`, `area-pm`, `area-ui`
