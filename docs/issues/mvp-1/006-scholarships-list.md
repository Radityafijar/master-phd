---
title: "Scholarship list page with funding priority"
labels: ["feature", "mvp-1", "priority-P1", "area-programs", "area-ui"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 4.2 Riset Program & Beasiswa
- **Requirement ID**: FR-003a, FR-003b
- **MVP Phase**: MVP 1
- **Dependencies**: #001 (Schema), #003 (Seed data)

## 🎯 User Story
As an **Owner or Viewer**,
I want to view scholarships sorted by funding priority,
So that I can focus on the most favorable funding options first.

## 📝 Description
Build the scholarships list page showing all scholarships with their funding priority, coverage type, and linked programs. Default sort by fundingPriority ascending (best first).

## ✅ Acceptance Criteria

### AC1: Scholarships Listed
```gherkin
Given 15 scholarships exist
When I visit /scholarships
Then all 15 scholarships are displayed
And each card shows: name, fundingPriority badge, coverage, stipend range
```

### AC2: Sorted by Funding Priority
```gherkin
Given scholarships with fundingPriority 1-6
When I visit /scholarships
Then scholarships are sorted by fundingPriority ascending
And KAUST Fellowship (priority 1) appears before LPDP (priority 6)
```

### AC3: Priority Color Coding
```gherkin
Given scholarships with different priorities
When displayed
Then priority 1-2: green badge
And priority 3-4: yellow badge
And priority 5-6: gray badge
```

### AC4: Filter by Funding Priority
```gherkin
Given scholarships exist
When I select priority filter "1,2" (Full funding)
Then only scholarships with fundingPriority 1 or 2 are shown
```

### AC5: Show Linked Programs Count
```gherkin
Given "KAUST Fellowship" is linked to 3 programs
When I view scholarships list
Then KAUST Fellowship card shows "3 programs terhubung"
```

### AC6: Scholarship Detail Link
```gherkin
Given I am viewing scholarships list
When I click on a scholarship card
Then I am navigated to /scholarships/[id]
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/scholarships/page.tsx` — Scholarships list page
- [ ] `src/components/scholarships/ScholarshipCard.tsx`
- [ ] `src/lib/queries/scholarships.ts`

### Data Model
- **Scholarship**: name, fundingPriority, coverage, stipend, benefits
- **ProgramScholarship**: Count of linked programs

### API Endpoints
- `GET /api/internal/scholarships?fundingPriority=1,2`

## 🚫 Out of Scope
- Scholarship detail page
- Scholarship comparison
- Application tracking per scholarship

## 🧪 Test Plan
- [ ] Integration test for scholarship query with priority sort
- [ ] E2E test for filter interaction
- [ ] E2E test for priority badge colors

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P1`, `area-programs`, `area-ui`
