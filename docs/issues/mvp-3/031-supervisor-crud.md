---
title: "Supervisor tracker CRUD"
labels: ["feature", "mvp-3", "priority-P1", "area-prep"]
milestone: "MVP 3"
---

## 📋 Requirement Reference
- **PRD Section**: 4.7 Supervisor Tracker
- **Requirement ID**: FR-008a
- **MVP Phase**: MVP 3
- **Dependencies**: #002 (Auth)

## 🎯 User Story
As an **Owner**,
I want to track potential supervisors,
So that I can manage outreach for PhD applications.

## 📝 Description
Implement Supervisor CRUD with university link, research areas, fit notes, and outreach status tracking.

## ✅ Acceptance Criteria

### AC1: Create Supervisor
```gherkin
Given I am logged in as Owner
When I POST /api/internal/supervisors with:
  {
    "name": "Prof. Jane Smith",
    "universityId": "[uni-id]",
    "department": "Computer Science",
    "researchAreas": "Machine Learning, NLP",
    "email": "jane.smith@kaust.edu.sa",
    "profileUrl": "https://kaust.edu.sa/faculty/jane-smith",
    "fitNote": "Research aligns with my ML interests"
  }
Then supervisor is created with outreachStatus = NOT_CONTACTED
```

### AC2: List Supervisors
```gherkin
Given 10 supervisors exist
When I GET /api/internal/supervisors
Then all supervisors are returned
And each includes: name, university, department, outreachStatus, lastContactAt
```

### AC3: Supervisor Card Display
```gherkin
Given supervisor "Prof. Jane Smith" at KAUST
When displayed in list
Then card shows:
  - Name: Prof. Jane Smith
  - University: KAUST
  - Department: Computer Science
  - Research: Machine Learning, NLP
  - Status badge: "Not Contacted" (gray)
```

### AC4: Link to University
```gherkin
Given supervisor is linked to University "KAUST"
When I view supervisor detail
Then university name is shown as link to university programs
```

### AC5: Profile URL Link
```gherkin
Given supervisor has profileUrl
When I view supervisor card
Then profile link opens in new tab
```

### AC6: Fit Note
```gherkin
Given supervisor has fitNote
When I view supervisor detail
Then "Research Fit" section shows the note
And Owner can edit the note
```

### AC7: Filter by Status
```gherkin
Given supervisors with various statuses
When I filter by "Contacted" (EMAIL_SENT or later)
Then only supervisors who have been contacted are shown
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/supervisors/page.tsx`
- [ ] `src/app/api/internal/supervisors/route.ts`
- [ ] `src/app/api/internal/supervisors/[id]/route.ts`
- [ ] `src/components/supervisors/SupervisorCard.tsx`
- [ ] `src/components/supervisors/SupervisorForm.tsx`

### Data Model (from schema.prisma)
- **Supervisor**: name, universityId, department, researchAreas, profileUrl, email, fitNote, outreachStatus (enum), lastContactAt, nextAction

### Outreach Status Enum
NOT_CONTACTED, EMAIL_SENT, FOLLOW_UP_SENT, REPLIED_POSITIVE, INTERVIEW_SCHEDULED, DECLINED

## 🚫 Out of Scope
- Email integration
- Supervisor discovery/research
- Publication tracking

## 🧪 Test Plan
- [ ] Integration tests for CRUD operations
- [ ] E2E test for supervisor creation flow
- [ ] E2E test for filtering

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-3`, `priority-P1`, `area-prep`
