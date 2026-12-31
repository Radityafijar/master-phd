---
title: "Prep modules CRUD with checklists"
labels: ["feature", "mvp-3", "priority-P1", "area-prep"]
milestone: "MVP 3"
---

## 📋 Requirement Reference
- **PRD Section**: 4.6 Modul Persiapan Belajar
- **Requirement ID**: FR-007a
- **MVP Phase**: MVP 3
- **Dependencies**: #002 (Auth)

## 🎯 User Story
As an **Owner**,
I want to create preparation modules with checklists,
So that I can track my learning progress for IELTS, GRE, SOP, etc.

## 📝 Description
Implement PrepModule CRUD with types (IELTS, TOEFL, GRE, SOP, RESEARCH_PROPOSAL, LOR_COORDINATION, SUPERVISOR_OUTREACH, LPDP). Each module has checklist items loaded from prep-checklists.md.

## ✅ Acceptance Criteria

### AC1: Create Prep Module
```gherkin
Given I am logged in as Owner
When I POST /api/internal/prep-modules with:
  {
    "type": "IELTS",
    "title": "IELTS Preparation",
    "targetScore": "7.0",
    "targetDate": "2027-03-15"
  }
Then module is created with status = IN_PROGRESS
And checklist items are auto-populated from prep-checklists.md for IELTS
```

### AC2: Module Types
```gherkin
Given I create prep modules
When I select type
Then these are available:
  - IELTS
  - TOEFL
  - GRE
  - SOP (Statement of Purpose)
  - RESEARCH_PROPOSAL
  - LOR_COORDINATION
  - SUPERVISOR_OUTREACH
  - LPDP
```

### AC3: Auto-Populated Checklists
```gherkin
Given I create IELTS module
When module is created
Then checklist items include (from prep-checklists.md):
  - Register for IELTS test date
  - Complete Listening practice tests
  - Complete Reading practice tests
  - Complete Writing Task 1 practice
  - Complete Writing Task 2 practice
  - Complete Speaking mock interviews
  - Review weak areas
  - Take official mock test
```

### AC4: List Prep Modules
```gherkin
Given 4 prep modules exist
When I GET /api/internal/prep-modules
Then all 4 modules returned
And each includes: type, title, targetScore, targetDate, status, checklistProgress
```

### AC5: Update Checklist Item
```gherkin
Given prep module has 8 checklist items
When I PATCH /api/internal/checklist-items/[id] with {"done": true}
Then item is marked done
And module checklistProgress updates (e.g., "1/8 (12%)")
```

### AC6: Module Progress Dashboard
```gherkin
Given prep modules exist
When I view dashboard or prep overview
Then each module shows progress bar based on checklist completion
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/prep/page.tsx` — Prep modules list
- [ ] `src/app/api/internal/prep-modules/route.ts`
- [ ] `src/app/api/internal/prep-modules/[id]/route.ts`
- [ ] `src/app/api/internal/checklist-items/[id]/route.ts`
- [ ] `src/components/prep/PrepModuleCard.tsx`
- [ ] `src/components/prep/ChecklistSection.tsx`
- [ ] `src/lib/prep-checklists.ts` — Checklist templates

### Data Model (from schema.prisma)
- **PrepModule**: type (enum), title, targetScore, targetDate, status
- **ChecklistItem**: prepModuleId, title, done

### Checklist Templates Source
Load from `docs/data/prep-checklists.md` or embedded in code

## 🚫 Out of Scope
- Custom checklist items (use predefined)
- Checklist item reordering
- Checklist item deletion

## 🧪 Test Plan
- [ ] Integration tests for CRUD operations
- [ ] Integration tests for checklist auto-population
- [ ] E2E test for checklist completion workflow

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-3`, `priority-P1`, `area-prep`
