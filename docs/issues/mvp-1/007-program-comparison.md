---
title: "Program comparison view"
labels: ["feature", "mvp-1", "priority-P2", "area-programs", "area-ui"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 4.2 Riset Program & Beasiswa
- **Requirement ID**: FR-002g
- **MVP Phase**: MVP 1
- **Dependencies**: #004 (Programs list)

## 🎯 User Story
As an **Owner or Viewer**,
I want to compare up to 4 programs side by side,
So that I can make informed decisions about which programs to apply to.

## 📝 Description
Build comparison view that displays 2-4 selected programs in columns, comparing: funding, requirements, deadlines, family support, fit score, and location.

## ✅ Acceptance Criteria

### AC1: Select Programs for Comparison
```gherkin
Given I am on /programs
When I check the comparison checkbox on 3 programs
Then "Bandingkan (3)" button appears in sticky footer
When I click the button
Then I am navigated to /programs/compare?ids=1,2,3
```

### AC2: Comparison Layout
```gherkin
Given I am on /programs/compare with 3 programs
When page loads
Then 3 columns are displayed side by side
And each column shows one program's details
```

### AC3: Comparison Rows
```gherkin
Given comparison view with programs
When I view the comparison
Then these rows are shown:
  - University
  - Country
  - Level
  - Funding Priority
  - Scholarship
  - Stipend
  - Application Deadline
  - Requirements Count
  - Family Support
  - Remote Work Policy
```

### AC4: Highlight Differences
```gherkin
Given 3 programs with different fundingPriority values
When displayed in comparison
Then the best fundingPriority (lowest number) is highlighted
```

### AC5: Max 4 Programs
```gherkin
Given I have 4 programs selected for comparison
When I try to select a 5th program
Then checkbox is disabled
And tooltip shows "Maksimal 4 program untuk dibandingkan"
```

### AC6: Remove from Comparison
```gherkin
Given 3 programs in comparison view
When I click X on one program column
Then that program is removed
And URL updates to show only 2 program IDs
```

### AC7: Minimum 2 Programs
```gherkin
Given only 1 program is selected
When I view comparison
Then message shows "Pilih minimal 2 program untuk membandingkan"
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/programs/compare/page.tsx`
- [ ] `src/components/programs/ComparisonTable.tsx`
- [ ] `src/components/programs/ComparisonCheckbox.tsx`

### Data Model
- Uses Program model with all relations

### State Management
- Selected program IDs stored in URL params for shareability

## 🚫 Out of Scope
- Export comparison as PDF
- Save comparison as preset
- Weighted scoring comparison

## 🧪 Test Plan
- [ ] E2E test for selection flow
- [ ] E2E test for comparison display
- [ ] E2E test for max 4 limit enforcement

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P2`, `area-programs`, `area-ui`
