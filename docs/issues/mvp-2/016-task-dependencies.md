---
title: "Task dependency management"
labels: ["feature", "mvp-2", "priority-P3", "area-pm"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.3 Project Management
- **Requirement ID**: FR-004e (dependency support)
- **MVP Phase**: MVP 2
- **Dependencies**: #012 (Tasks CRUD)

## 🎯 User Story
As an **Owner**,
I want to define dependencies between tasks,
So that I can track which tasks must be completed before others.

## 📝 Description
Implement TaskDependency model to link tasks with "blocks"/"blocked by" relationships. Prevent circular dependencies. Show blocked tasks in Kanban and Timeline.

## ✅ Acceptance Criteria

### AC1: Add Dependency
```gherkin
Given task A "Complete CV" and task B "Submit Application"
When I add dependency: B depends on A
Then TaskDependency record is created: taskId=B, dependsOnId=A
And task B shows "Blocked by: Complete CV"
```

### AC2: List Dependencies
```gherkin
Given task B has 2 dependencies (A and C)
When I GET /api/internal/tasks/[B]/dependencies
Then response includes both dependencies with task details
```

### AC3: Remove Dependency
```gherkin
Given task B depends on A
When I DELETE the dependency
Then dependency is removed
And task B no longer shows as blocked
```

### AC4: Circular Prevention
```gherkin
Given A depends on B
When I try to make B depend on A
Then request fails with 400 "Circular dependency detected"
And no new dependency is created
```

### AC5: Transitive Circular Check
```gherkin
Given A → B → C (A blocks B, B blocks C)
When I try to make C → A
Then request fails with 400 "Circular dependency detected"
```

### AC6: Blocked Indicator on Kanban
```gherkin
Given task B is blocked by incomplete task A
When B appears on Kanban board
Then B shows blocked icon/indicator
And tooltip shows "Blocked by: [A title]"
```

### AC7: Dependency Completion
```gherkin
Given task B blocked by A
When task A status changes to DONE
Then task B no longer shows as blocked
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/internal/tasks/[id]/dependencies/route.ts`
- [ ] `src/lib/dependencies.ts` — Circular check logic

### Files to Modify
- [ ] `src/components/tasks/TaskCard.tsx` — Blocked indicator
- [ ] `src/components/tasks/TaskForm.tsx` — Dependency selector

### Data Model
- **TaskDependency**: taskId, dependsOnId (both FK to Task)

### Algorithm: Circular Check
```typescript
function hasCircularDependency(taskId, dependsOnId): boolean {
  // BFS/DFS to check if dependsOnId eventually reaches taskId
}
```

## 🚫 Out of Scope
- Dependency types (finish-to-start, start-to-start)
- Lead/lag time
- Auto-scheduling based on dependencies

## 🧪 Test Plan
- [ ] Unit tests for circular dependency detection
- [ ] Integration tests for CRUD operations
- [ ] E2E test for dependency indicator

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P3`, `area-pm`
