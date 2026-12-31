---
title: "[Epic] Document Checklist"
labels: ["epic", "mvp-2", "area-pm"]
milestone: "MVP 2"
---

## 📋 Epic Reference
- **PRD Section**: 4.5 Checklist Dokumen
- **MVP Phase**: MVP 2
- **Epic Owner**: Owner

## 🎯 Epic Summary

Track document preparation status: SOP, CV, LoR, transcripts, passport, research proposal, etc. Each document progresses through status workflow: Not Started → In Progress → Draft Ready → Submitted → Verified.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-006a | Document status update with timestamp | P1 |
| FR-006b | Document file link accessible | P2 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #020 — Document checklist CRUD

### Should Have (P2)
- [ ] #021 — Document status workflow

## ✅ Epic Definition of Done

- [ ] All P1 stories merged
- [ ] Documents can be created with category (SOP, CV, LoR, etc.)
- [ ] Status transitions work (Not Started → Verified)
- [ ] File URL can be attached and accessed
- [ ] Dashboard shows document completion percentage

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/documents/page.tsx` — Document checklist

### Key Data Models
- `Document` — name, category, status (enum), fileUrl, targetDate

### Integration Points
- Document can link to Application (application-specific docs)

## 🚫 Explicit Non-Goals
- File upload storage (use external links)
- Document versioning
- Document templates/generation

## 📊 Success Metrics
- All document categories from PRD are supported
- Status changes persist correctly

## 🏷️ Labels
`epic`, `mvp-2`, `area-pm`
