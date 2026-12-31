---
title: "Family support matrix by country"
labels: ["feature", "mvp-2", "priority-P2", "area-ui"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.8 Budget & Keluarga
- **Requirement ID**: FR-009b
- **MVP Phase**: MVP 2
- **Dependencies**: #004 (Programs list)

## 🎯 User Story
As an **Owner or Viewer**,
I want to compare family support options by country,
So that I can evaluate destinations for my wife and baby.

## 📝 Description
Build family support matrix showing per-country information: visa dependents, housing support, maternity insurance, remote work rules. Data comes from Program.familySupport field aggregated by country.

## ✅ Acceptance Criteria

### AC1: Matrix Display
```gherkin
Given programs exist in 5 countries
When I visit /family
Then family matrix section shows comparison table
And columns are: Country, Dependent Visa, Housing, Maternity, Remote Work
```

### AC2: Data from Programs
```gherkin
Given 3 programs in Australia with familySupport data
When matrix is rendered
Then Australia row shows aggregated info:
  - Best available housing support
  - Dependent visa summary
  - Maternity coverage notes
```

### AC3: Country Rows
```gherkin
Given shortlisted programs in: UAE, Australia, Germany, Sweden
When I view matrix
Then rows for those 4 countries are shown
And sorted by name alphabetically
```

### AC4: Detail Tooltip
```gherkin
Given Germany row shows "Dependent visa: Yes"
When I hover/click on the cell
Then tooltip shows details: "Partner can apply for family reunion visa after primary visa approved"
```

### AC5: Filter to Shortlisted Only
```gherkin
Given 20 programs, 5 shortlisted in 3 countries
When I enable "Hanya negara shortlisted" toggle
Then matrix shows only those 3 countries
```

### AC6: Empty State
```gherkin
Given no programs have familySupport data
When I view matrix
Then message shows "Belum ada data dukungan keluarga"
And link to programs page to review
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/components/family/FamilyMatrix.tsx`
- [ ] `src/components/family/MatrixRow.tsx`
- [ ] `src/lib/queries/family.ts`

### Files to Modify
- [ ] `src/app/(app)/family/page.tsx` — Add matrix section

### Data Aggregation
```sql
SELECT 
  u.country,
  GROUP_CONCAT(DISTINCT p.familySupport) as support_notes
FROM Program p
JOIN University u ON p.universityId = u.id
WHERE p.shortlistTier IS NOT NULL
GROUP BY u.country
```

## 🚫 Out of Scope
- Detailed visa requirements research
- Country-specific research pages
- Automatic data updates

## 📎 Open Questions
- [ ] **[DESIGN]**: Should we add structured fields to Program (dependentVisa, housingSupport, etc.) instead of free-text familySupport?

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P2`, `area-ui`
