---
title: "Program detail page"
labels: ["feature", "mvp-1", "priority-P2", "area-programs", "area-ui"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 4.2 Riset Program & Beasiswa
- **Requirement ID**: FR-002b
- **MVP Phase**: MVP 1
- **Dependencies**: #004 (Programs list)

## 🎯 User Story
As an **Owner or Viewer**,
I want to view detailed information about a program,
So that I can evaluate if it fits my goals.

## 📝 Description
Build the program detail page showing requirements, scholarships, stipend, family support, remote work rules, source URL, and verification info. Owner can create an application from this page.

## ✅ Acceptance Criteria

### AC1: Basic Info Displayed
```gherkin
Given program "KAUST MS CS" exists
When I visit /programs/[id]
Then I see: program name, university name, level, field, intake dates
And I see funding priority badge and fit score
```

### AC2: Requirements Shown
```gherkin
Given program has 5 requirements
When I view program detail
Then all 5 requirements are listed
And each shows: requirement text, mandatory flag, status
```

### AC3: Scholarship Info
```gherkin
Given program is linked to "KAUST Fellowship" scholarship
When I view program detail
Then scholarship section shows: name, coverage, stipend, benefits
```

### AC4: Family Support
```gherkin
Given program.familySupport = "Housing allowance, visa support for dependents"
When I view program detail
Then family support section displays this information
```

### AC5: Source and Verification
```gherkin
Given program has sourceUrl = "https://kaust.edu.sa/..."
And verifiedAt = "2026-12-01"
And confidence = HIGH_OFFICIAL
When I view program detail
Then I see source link, verification date, and confidence badge
```

### AC6: Create Application (Owner only)
```gherkin
Given I am logged in as Owner
When I view program detail
Then "Buat Aplikasi" button is visible
When I click it
Then I am redirected to application creation for this program
```

### AC7: No Application Button for Viewer
```gherkin
Given I am logged in as Viewer
When I view program detail
Then "Buat Aplikasi" button is NOT visible
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/programs/[id]/page.tsx` — Program detail page
- [ ] `src/components/programs/ProgramDetail.tsx` — Detail component
- [ ] `src/components/programs/RequirementsList.tsx`
- [ ] `src/components/programs/ScholarshipCard.tsx`

### Data Model
- **Program**: All fields including relations
- **Requirement**: Linked to program
- **ProgramScholarship**: Junction to Scholarship

## 🚫 Out of Scope
- Inline editing of program data
- Application creation form (linked to pipeline)
- History/changelog view

## 🧪 Test Plan
- [ ] Integration test for program detail API
- [ ] E2E test for page load and content display
- [ ] E2E test for Owner vs Viewer button visibility

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P2`, `area-programs`, `area-ui`
