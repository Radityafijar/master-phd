---
title: "GRE requirement indicator on programs"
labels: ["feature", "mvp-3", "priority-P3", "area-programs", "area-ui"]
milestone: "MVP 3"
---

## 📋 Requirement Reference
- **PRD Section**: 4.6 Modul Persiapan Belajar
- **Requirement ID**: FR-007f
- **MVP Phase**: MVP 3
- **Dependencies**: #004 (Programs list)

## 🎯 User Story
As an **Owner or Viewer**,
I want to see GRE requirements on program listings,
So that I can quickly identify which programs require GRE.

## 📝 Description
Add GRE requirement indicator to program cards and detail pages. Show if GRE is required, optional, or not accepted. Enable filtering by GRE requirement.

## ✅ Acceptance Criteria

### AC1: GRE Badge on Program Card
```gherkin
Given program has requirement with text containing "GRE"
When displayed in programs list
Then badge shows one of:
  - "GRE Required" (red)
  - "GRE Optional" (yellow)
  - No badge if GRE not mentioned
```

### AC2: GRE Detection Logic
```gherkin
Given program requirements
When scanning for GRE status
Then:
  - "GRE required" text → GRE Required
  - "GRE recommended" or "GRE optional" text → GRE Optional
  - "GRE not required" or "No GRE" text → No GRE badge
```

### AC3: Filter by GRE
```gherkin
Given I am on programs list
When I select filter "No GRE Required"
Then only programs without GRE requirement are shown
```

### AC4: Program Detail Display
```gherkin
Given program detail page
When GRE is required
Then requirements section highlights GRE requirement
And shows minimum score if specified
```

### AC5: Dashboard GRE Status
```gherkin
Given user is preparing for GRE
When viewing dashboard
Then note shows "X of your shortlisted programs require GRE"
```

## 🔧 Technical Scope

### Files to Modify
- [ ] `src/components/programs/ProgramCard.tsx` — Add GRE badge
- [ ] `src/components/programs/ProgramFilters.tsx` — Add GRE filter
- [ ] `src/lib/queries/programs.ts` — Filter logic

### Files to Create
- [ ] `src/lib/gre-detection.ts` — Text analysis for GRE status

### Data Model
GRE status is derived from Requirement.text, not stored separately.

### Detection Algorithm
```typescript
function detectGreStatus(requirements: Requirement[]): 'required' | 'optional' | null {
  for (const req of requirements) {
    const text = req.text.toLowerCase();
    if (text.includes('gre required')) return 'required';
    if (text.includes('gre optional') || text.includes('gre recommended')) return 'optional';
    if (text.includes('no gre') || text.includes('gre not required')) return null;
  }
  return null; // No mention = no badge
}
```

## 🚫 Out of Scope
- Other test requirement indicators (GMAT, MCAT, etc.)
- Minimum score tracking
- Test waiver information

## 🧪 Test Plan
- [ ] Unit tests for GRE detection logic
- [ ] E2E test for filter by GRE requirement

## 📎 Open Questions
- [ ] **[DATA]**: Should we add structured `greRequired` field to Program model for more reliable detection?

## 🏷️ Labels
`feature`, `mvp-3`, `priority-P3`, `area-programs`, `area-ui`
