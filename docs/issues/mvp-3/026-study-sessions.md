---
title: "Study session logging"
labels: ["feature", "mvp-3", "priority-P1", "area-prep"]
milestone: "MVP 3"
---

## 📋 Requirement Reference
- **PRD Section**: 4.6 Modul Persiapan Belajar
- **Requirement ID**: FR-007b
- **MVP Phase**: MVP 3
- **Dependencies**: #025 (Prep modules)

## 🎯 User Story
As an **Owner**,
I want to log study sessions for each prep module,
So that I can track time spent preparing.

## 📝 Description
Implement study session logging with date, duration, focus area, and notes. Sessions are linked to PrepModule.

## ✅ Acceptance Criteria

### AC1: Log Study Session
```gherkin
Given prep module "IELTS" exists
When I POST /api/internal/study-sessions with:
  {
    "prepModuleId": "[ielts-id]",
    "startedAt": "2027-01-05T09:00:00Z",
    "durationMin": 90,
    "focus": "Listening",
    "notes": "Practice test 3, score improved to 7.5"
  }
Then session is created
And response includes session ID
```

### AC2: Session Form
```gherkin
Given I am on prep module detail page
When I click "Log Session"
Then form opens with:
  - Date/time picker (default: now)
  - Duration input (minutes)
  - Focus dropdown (Reading, Writing, Listening, Speaking for IELTS)
  - Notes textarea
```

### AC3: Focus Options per Type
```gherkin
Given prep module type is IELTS
When I log session
Then focus options are: Reading, Writing, Listening, Speaking, Vocabulary, General

Given prep module type is GRE
When I log session
Then focus options are: Verbal, Quant, AWA, Vocabulary, General
```

### AC4: Session History
```gherkin
Given prep module has 10 study sessions
When I view module detail
Then sessions are listed in reverse chronological order
And each shows: date, duration, focus, notes (truncated)
```

### AC5: Quick Log
```gherkin
Given I am on prep modules list
When I click "Quick Log" on a module
Then modal opens with prepModule pre-selected
And I can quickly log duration and focus
```

### AC6: Edit/Delete Session
```gherkin
Given session exists
When I edit session
Then I can change duration, focus, notes
When I delete session
Then session is removed
And total hours recalculates
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/api/internal/study-sessions/route.ts`
- [ ] `src/app/api/internal/study-sessions/[id]/route.ts`
- [ ] `src/components/prep/StudySessionForm.tsx`
- [ ] `src/components/prep/SessionHistory.tsx`
- [ ] `src/lib/study-focus.ts` — Focus options per type

### Data Model (from schema.prisma)
- **StudySession**: prepModuleId, startedAt, durationMin, focus, notes

### Focus Options by Type
```typescript
const focusOptions = {
  IELTS: ['Reading', 'Writing', 'Listening', 'Speaking', 'Vocabulary', 'General'],
  GRE: ['Verbal', 'Quant', 'AWA', 'Vocabulary', 'General'],
  TOEFL: ['Reading', 'Listening', 'Speaking', 'Writing', 'General'],
  SOP: ['Drafting', 'Revision', 'Review', 'General'],
  // ... etc
}
```

## 🚫 Out of Scope
- Timer/stopwatch for sessions
- Session reminders
- Session templates

## 🧪 Test Plan
- [ ] Integration tests for CRUD operations
- [ ] E2E test for session logging flow
- [ ] E2E test for focus options by type

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-3`, `priority-P1`, `area-prep`
