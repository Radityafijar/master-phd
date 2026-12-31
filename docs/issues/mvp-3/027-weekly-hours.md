---
title: "Weekly study hours calculation"
labels: ["feature", "mvp-3", "priority-P2", "area-prep", "area-ui"]
milestone: "MVP 3"
---

## 📋 Requirement Reference
- **PRD Section**: 4.6 Modul Persiapan Belajar
- **Requirement ID**: FR-007c
- **MVP Phase**: MVP 3
- **Dependencies**: #026 (Study sessions)

## 🎯 User Story
As an **Owner or Viewer**,
I want to see weekly study hours summary,
So that I can track if I'm meeting my study goals.

## 📝 Description
Calculate and display weekly study hours per module and total. Show current week, previous weeks trend, and optional weekly goal tracking.

## ✅ Acceptance Criteria

### AC1: Current Week Hours
```gherkin
Given 5 study sessions this week totaling 7.5 hours
When I view prep overview
Then "This Week" card shows "7.5 hours"
```

### AC2: Per-Module Weekly Hours
```gherkin
Given this week: IELTS 3h, GRE 2h, SOP 2.5h
When I view prep modules
Then each module shows its weekly hours:
  - IELTS: 3h this week
  - GRE: 2h this week
  - SOP: 2.5h this week
```

### AC3: Weekly History
```gherkin
Given I view prep overview
When I click "Weekly History"
Then table shows last 8 weeks:
| Week       | IELTS | GRE | SOP | Total |
| Dec 25-31  | 3h    | 2h  | 2.5h| 7.5h  |
| Dec 18-24  | 4h    | 1h  | 3h  | 8h    |
| ...        |       |     |     |       |
```

### AC4: Week Definition
```gherkin
Given today is Thursday Dec 31
When calculating "this week"
Then week is Monday Dec 29 to Sunday Jan 4
And sessions are grouped by their startedAt date
```

### AC5: Dashboard Widget
```gherkin
Given I view dashboard
When prep progress widget loads
Then it shows "Study this week: 7.5h"
And mini chart shows last 4 weeks trend
```

### AC6: Empty Week
```gherkin
Given no study sessions this week
When I view weekly hours
Then "This Week" shows "0 hours"
And subtle message: "Start a study session!"
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/components/prep/WeeklyHours.tsx`
- [ ] `src/components/prep/WeeklyHistory.tsx`
- [ ] `src/lib/queries/weekly-hours.ts`

### Files to Modify
- [ ] `src/app/(app)/prep/page.tsx` — Add weekly summary
- [ ] `src/components/dashboard/PrepProgressWidget.tsx` — Add weekly hours

### Query
```sql
SELECT 
  DATE_TRUNC('week', started_at) as week_start,
  prep_module_id,
  SUM(duration_min) / 60.0 as hours
FROM StudySession
WHERE started_at >= NOW() - INTERVAL '8 weeks'
GROUP BY week_start, prep_module_id
ORDER BY week_start DESC
```

## 🚫 Out of Scope
- Weekly goals setting
- Study streaks
- Notifications for missed goals

## 🧪 Test Plan
- [ ] Unit tests for week calculation
- [ ] Integration tests for aggregation query
- [ ] E2E test for weekly display

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-3`, `priority-P2`, `area-prep`, `area-ui`
