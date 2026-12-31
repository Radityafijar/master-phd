---
title: "Document checklist CRUD"
labels: ["feature", "mvp-2", "priority-P1", "area-pm"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.5 Checklist Dokumen
- **Requirement ID**: FR-006a, FR-006b
- **MVP Phase**: MVP 2
- **Dependencies**: #002 (Auth)

## 🎯 User Story
As an **Owner**,
I want to track document preparation status,
So that I can ensure all required documents are ready before deadlines.

## 📝 Description
Implement Document checklist with categories (SOP, CV, LoR, transcript, passport, research proposal, etc.) and status tracking.

## ✅ Acceptance Criteria

### AC1: Create Document
```gherkin
Given I am logged in as Owner
When I POST /api/internal/documents with:
  {
    "name": "Statement of Purpose - KAUST",
    "category": "SOP",
    "targetDate": "2027-01-10"
  }
Then document is created with status = NOT_STARTED
And response includes document ID
```

### AC2: Document Categories
```gherkin
Given I create documents
When I select category
Then these categories are available:
  - SOP (Statement of Purpose)
  - CV (Curriculum Vitae)
  - LOR (Letter of Recommendation)
  - TRANSCRIPT
  - PASSPORT
  - RESEARCH_PROPOSAL
  - LANGUAGE_CERT (IELTS/TOEFL score)
  - OTHER
```

### AC3: List Documents
```gherkin
Given 10 documents exist
When I GET /api/internal/documents
Then all documents are returned
And grouped by category
And each shows: name, category, status, targetDate, fileUrl
```

### AC4: Update Document Status
```gherkin
Given document is NOT_STARTED
When I PATCH /api/internal/documents/[id] with {"status": "IN_PROGRESS"}
Then document status is IN_PROGRESS
```

### AC5: Attach File URL
```gherkin
Given document exists
When I PATCH /api/internal/documents/[id] with {"fileUrl": "https://drive.google.com/..."}
Then fileUrl is saved
And document card shows clickable link
```

### AC6: Link to Application
```gherkin
Given document and application exist
When I PATCH /api/internal/documents/[id] with {"applicationId": "[app-id]"}
Then document is linked to application
And appears in application detail's document section
```

### AC7: Dashboard Progress
```gherkin
Given 5 documents, 2 with status VERIFIED
When dashboard calculates document progress
Then progress shows "2/5 documents complete (40%)"
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/documents/page.tsx`
- [ ] `src/app/api/internal/documents/route.ts`
- [ ] `src/app/api/internal/documents/[id]/route.ts`
- [ ] `src/components/documents/DocumentList.tsx`
- [ ] `src/components/documents/DocumentCard.tsx`

### Data Model (from schema.prisma)
- **Document**: name, category (enum), status (enum), fileUrl?, targetDate?, applicationId?

### Status Enum
NOT_STARTED, IN_PROGRESS, DRAFT_READY, SUBMITTED, VERIFIED

### Category Enum
SOP, CV, LOR, TRANSCRIPT, PASSPORT, RESEARCH_PROPOSAL, LANGUAGE_CERT, OTHER

## 🚫 Out of Scope
- File upload (use external links)
- Document versioning
- Template documents

## 🧪 Test Plan
- [ ] Integration tests for CRUD operations
- [ ] E2E test for status workflow
- [ ] E2E test for dashboard progress calculation

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P1`, `area-pm`
