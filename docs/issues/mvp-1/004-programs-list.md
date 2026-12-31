---
title: "Program list page with filters"
labels: ["feature", "mvp-1", "priority-P1", "area-programs", "area-ui"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 4.2 Riset Program & Beasiswa
- **Requirement ID**: FR-002a, FR-002f, FR-002g
- **MVP Phase**: MVP 1
- **Dependencies**: #001 (Schema), #002 (Auth), #003 (Seed data)

## 🎯 User Story
As an **Owner or Viewer**,
I want to view and filter the list of graduate programs,
So that I can find programs matching my criteria.

## 📝 Description
Build the programs list page with filters for country, field, level, windowTag, shortlistTier, and fundingPriority. DEPRIORITIZED_EARLY_2027 programs hidden by default. Toggle to hide LPDP fallback programs.

## ✅ Acceptance Criteria

### AC1: Programs Listed
```gherkin
Given 20 programs exist in database
And 3 have windowTag = DEPRIORITIZED_EARLY_2027
When Owner visits /programs
Then 17 programs are displayed (excluding deprioritized)
And each card shows: name, university, country, level, fundingPriority badge
```

### AC2: Filter by Country
```gherkin
Given programs exist with countries: Australia (5), Germany (3), UAE (4)
When Owner selects country filter "Australia"
Then exactly 5 programs are shown
And all displayed programs have country = "Australia"
```

### AC3: Filter by Funding Priority
```gherkin
Given programs with fundingPriority 1-6
When Owner selects fundingPriority filter "1,2"
Then only programs with fundingPriority 1 or 2 are shown
```

### AC4: Hide LPDP Toggle
```gherkin
Given 5 programs have fundingPriority >= 5 (BPI/LPDP fallback)
When Owner enables "Sembunyikan fallback LPDP" toggle
Then those 5 programs are hidden
When Owner disables the toggle
Then those 5 programs reappear
```

### AC5: Show Deprioritized
```gherkin
Given 3 programs have windowTag = DEPRIORITIZED_EARLY_2027
When Owner enables "Tampilkan deprioritized" filter
Then all 20 programs are shown
And deprioritized programs have a dimmed or labeled appearance
```

### AC6: Combined Filters
```gherkin
Given programs exist
When Owner selects country "Australia" AND fundingPriority "2"
Then only programs matching BOTH criteria are shown
```

### AC7: Empty State
```gherkin
Given filter combination matches 0 programs
When filters are applied
Then message "Tidak ada program yang cocok" is shown
And "Reset filter" button clears all filters
```

### AC8: Viewer Access
```gherkin
Given I am logged in as Viewer
When I visit /programs
Then I can view and filter programs
But no edit/create buttons are visible
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/programs/page.tsx` — Programs list page
- [ ] `src/components/programs/ProgramCard.tsx` — Program card component
- [ ] `src/components/programs/ProgramFilters.tsx` — Filter controls
- [ ] `src/lib/queries/programs.ts` — Data fetching

### Files to Modify
- [ ] `src/app/(app)/layout.tsx` — Add programs to navigation

### Data Model (from schema.prisma)
- **Program**: name, level, field, country (via university), windowTag, shortlistTier, fundingPriority
- **University**: country, region

### API Endpoints
- `GET /api/internal/programs?country=...&fundingPriority=...&showDeprioritized=true`

## 🚫 Out of Scope
- Program detail page (separate issue #005)
- Program comparison (separate issue #007)
- Full-text search
- Sorting options

## 🧪 Test Plan
- [ ] Unit tests for filter logic
- [ ] Integration tests for API with filters
- [ ] E2E test for filter interaction
- [ ] E2E test for Viewer read-only access

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P1`, `area-programs`, `area-ui`
