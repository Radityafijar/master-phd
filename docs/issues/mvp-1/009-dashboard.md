---
title: "Dashboard with key metrics"
labels: ["feature", "mvp-1", "priority-P1", "area-ui"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 4.1 Dashboard Overview, 7. Non-Fungsional
- **Requirement ID**: FR-001a, FR-001b, FR-001c, NFR-001a
- **MVP Phase**: MVP 1
- **Dependencies**: #002 (Auth), #004 (Programs), #008 (Deadlines)

## 🎯 User Story
As an **Owner or Viewer**,
I want to see a dashboard with key metrics and upcoming deadlines,
So that I can quickly understand my application progress.

## 📝 Description
Build the main dashboard showing: upcoming deadlines, prep progress, application status summary, and quick actions. Mobile-responsive with priority information above the fold.

## ✅ Acceptance Criteria

### AC1: Upcoming Deadlines Widget
```gherkin
Given 10 future deadlines exist
When I visit /dashboard
Then "Deadline Mendatang" widget shows next 5 deadlines
And each shows: date, title, program name
And deadlines within 7 days are highlighted in red
```

### AC2: Application Summary
```gherkin
Given 8 applications in various stages
When I view dashboard
Then application summary shows counts by stage:
  - Researching: X
  - Preparing: X
  - Submitted: X
  - Offered/Accepted: X
```

### AC3: Prep Progress Widget
```gherkin
Given prep modules exist with mock test scores
When I view dashboard
Then prep progress shows:
  - IELTS: current score / target score
  - GRE: current score / target score
  - Overall progress percentage
```

### AC4: Quick Actions (Owner only)
```gherkin
Given I am logged in as Owner
When I view dashboard
Then quick action buttons are visible:
  - "Tambah Program"
  - "Buat Tugas"
  - "Catat Belajar"
```

### AC5: No Quick Actions for Viewer
```gherkin
Given I am logged in as Viewer
When I view dashboard
Then quick action buttons are NOT visible
```

### AC6: Mobile Responsive
```gherkin
Given I am on mobile viewport (< 768px)
When I view dashboard
Then widgets stack vertically
And deadlines widget appears first
And all content is readable without horizontal scroll
```

### AC7: Empty State
```gherkin
Given no applications or deadlines exist
When I view dashboard
Then appropriate empty states are shown:
  - "Belum ada deadline" with link to /deadlines
  - "Belum ada aplikasi" with link to /programs
```

### AC8: Page Load Performance
```gherkin
Given database has typical data volume
When I load /dashboard
Then page renders with data in < 2 seconds
And LCP (Largest Contentful Paint) < 2.5s
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/dashboard/page.tsx` — Or default page.tsx
- [ ] `src/components/dashboard/DeadlinesWidget.tsx`
- [ ] `src/components/dashboard/ApplicationSummary.tsx`
- [ ] `src/components/dashboard/PrepProgressWidget.tsx`
- [ ] `src/components/dashboard/QuickActions.tsx`
- [ ] `src/lib/queries/dashboard.ts`

### Data Aggregation
- Deadlines: SELECT next 5 WHERE date > now() ORDER BY date ASC
- Applications: GROUP BY stage
- PrepModules: Latest MockTest score per module

## 🚫 Out of Scope
- Dashboard customization
- Widget reordering
- Detailed analytics

## 🧪 Test Plan
- [ ] Integration test for dashboard data aggregation
- [ ] E2E test for widget display
- [ ] E2E test for Owner vs Viewer quick actions
- [ ] Performance test for load time

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P1`, `area-ui`
