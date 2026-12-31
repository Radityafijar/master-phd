---
title: "Mock test score recording"
labels: ["feature", "mvp-3", "priority-P1", "area-prep"]
milestone: "MVP 3"
---

## 📋 Requirement Reference
- **PRD Section**: 4.6 Modul Persiapan Belajar
- **Requirement ID**: FR-007d
- **MVP Phase**: MVP 3
- **Dependencies**: #025 (Prep modules)

## 🎯 User Story
As an **Owner**,
I want to record mock test scores,
So that I can track my progress toward target scores.

## 📝 Description
Implement MockTest recording with overall score and section scores. Section scores vary by test type (IELTS bands, GRE sections, etc.). Store section scores as JSON for flexibility.

## ✅ Acceptance Criteria

### AC1: Record IELTS Mock Test
```gherkin
Given prep module "IELTS" exists
When I POST /api/internal/mock-tests with:
  {
    "prepModuleId": "[ielts-id]",
    "testType": "IELTS",
    "takenAt": "2027-01-05",
    "overall": 6.5,
    "sectionScores": {
      "listening": 7.0,
      "reading": 6.5,
      "writing": 6.0,
      "speaking": 6.5
    }
  }
Then mock test is created
And response includes test ID
```

### AC2: Record GRE Mock Test
```gherkin
Given prep module "GRE" exists
When I record GRE mock test
Then form includes:
  - Overall (optional for GRE)
  - Verbal score (130-170)
  - Quant score (130-170)
  - AWA score (0-6)
```

### AC3: Section Score Validation
```gherkin
Given I record IELTS test
When I enter band score 10 (invalid)
Then validation fails: "IELTS band score must be 0-9"

Given I record GRE test
When I enter Verbal 180 (invalid)
Then validation fails: "GRE Verbal score must be 130-170"
```

### AC4: Mock Test History
```gherkin
Given prep module has 5 mock tests
When I view module detail
Then mock tests are listed with:
  - Date
  - Overall score
  - Section breakdown
And sorted by date descending
```

### AC5: Latest Score Display
```gherkin
Given 3 IELTS mock tests, most recent with overall 6.5
When I view prep modules list
Then IELTS module shows "Latest: 6.5 / Target: 7.0"
```

### AC6: Edit/Delete Mock Test
```gherkin
Given mock test exists
When I edit
Then I can update scores
When I delete
Then test is removed from history
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/internal/mock-tests/route.ts`
- [ ] `src/app/api/internal/mock-tests/[id]/route.ts`
- [ ] `src/components/prep/MockTestForm.tsx`
- [ ] `src/components/prep/MockTestHistory.tsx`
- [ ] `src/lib/score-validation.ts` — Score range validation

### Data Model (from schema.prisma)
- **MockTest**: prepModuleId, testType, takenAt, overall, sectionScores (Json)

### Section Score Structures
```typescript
// IELTS
{ listening: 7.0, reading: 6.5, writing: 6.0, speaking: 6.5 }

// GRE
{ verbal: 155, quant: 165, awa: 4.0 }

// TOEFL
{ reading: 28, listening: 27, speaking: 24, writing: 26 }
```

## 🚫 Out of Scope
- Official test score import
- Score prediction
- Section-specific recommendations

## 🧪 Test Plan
- [ ] Unit tests for score validation
- [ ] Integration tests for CRUD operations
- [ ] E2E test for recording mock test

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-3`, `priority-P1`, `area-prep`
