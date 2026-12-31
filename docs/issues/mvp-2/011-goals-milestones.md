---
title: "Goals and milestones CRUD"
labels: ["feature", "mvp-2", "priority-P1", "area-pm"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.3 Project Management
- **Requirement ID**: FR-004a
- **MVP Phase**: MVP 2
- **Dependencies**: #002 (Auth)

## 🎯 User Story
As an **Owner**,
I want to create goals with milestones,
So that I can track progress toward my application objectives.

## 📝 Description
Implement CRUD for Goals and Milestones. Each Goal has a target date and status. Milestones are sub-goals within a Goal with their own due dates.

## ✅ Acceptance Criteria

### AC1: Create Goal
```gherkin
Given I am logged in as Owner
When I POST /api/internal/goals with {"title": "Submit KAUST Application", "targetDate": "2027-01-15"}
Then goal is created with status = NOT_STARTED
And response includes goal ID
```

### AC2: List Goals with Progress
```gherkin
Given 3 goals exist, one with 2/4 milestones completed
When I GET /api/internal/goals
Then 3 goals are returned
And goal with milestones shows "2/4 milestones (50%)"
```

### AC3: Create Milestone
```gherkin
Given goal "Submit KAUST Application" exists
When I POST /api/internal/goals/[id]/milestones with {"title": "Complete SOP", "dueDate": "2027-01-01"}
Then milestone is created linked to the goal
And goal progress updates to "0/1 milestones (0%)"
```

### AC4: Update Milestone Status
```gherkin
Given milestone "Complete SOP" is NOT_STARTED
When I PATCH /api/internal/milestones/[id] with {"status": "COMPLETED"}
Then milestone status is COMPLETED
And goal progress updates to "1/1 milestones (100%)"
```

### AC5: Delete Goal
```gherkin
Given goal exists with 2 milestones
When I DELETE /api/internal/goals/[id]
Then goal is deleted
And all milestones are cascade deleted
```

### AC6: Viewer Cannot Mutate
```gherkin
Given I am logged in as Viewer
When I try to POST/PATCH/DELETE goals
Then response is 403 Forbidden
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/goals/page.tsx` — Goals list page
- [ ] `src/app/api/internal/goals/route.ts`
- [ ] `src/app/api/internal/goals/[id]/route.ts`
- [ ] `src/app/api/internal/goals/[id]/milestones/route.ts`
- [ ] `src/app/api/internal/milestones/[id]/route.ts`
- [ ] `src/components/goals/GoalCard.tsx`
- [ ] `src/components/goals/MilestoneList.tsx`

### Data Model (from schema.prisma)
- **Goal**: title, description, targetDate, status
- **Milestone**: goalId, title, dueDate, status

### API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/internal/goals` | List goals with milestone progress |
| POST | `/api/internal/goals` | Create goal |
| PATCH | `/api/internal/goals/[id]` | Update goal |
| DELETE | `/api/internal/goals/[id]` | Delete goal and milestones |
| POST | `/api/internal/goals/[id]/milestones` | Create milestone |
| PATCH | `/api/internal/milestones/[id]` | Update milestone |
| DELETE | `/api/internal/milestones/[id]` | Delete milestone |

## 🚫 Out of Scope
- Milestone dependencies
- Goal templates
- Sharing goals

## 🧪 Test Plan
- [ ] Unit tests for progress calculation
- [ ] Integration tests for CRUD operations
- [ ] E2E test for goal/milestone workflow

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P1`, `area-pm`
