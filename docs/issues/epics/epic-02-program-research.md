---
title: "[Epic] Program & Scholarship Research"
labels: ["epic", "mvp-1", "area-programs", "area-ui"]
milestone: "MVP 1"
---

## 📋 Epic Reference
- **PRD Section**: 4.1 Dashboard Ringkasan, 4.2 Riset Program & Beasiswa, 4.2a Prioritas Pendanaan
- **MVP Phase**: MVP 1
- **Epic Owner**: Owner

## 🎯 Epic Summary

Build the core research tracking features: program and scholarship listings with filters, detail views, comparison tool, deadline calendar, and dashboard summary. The funding priority system ensures LPDP appears last while full-funding fellowships rank highest.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-001 | Dashboard with countdown, progress, warnings | P1 |
| FR-002 | Program/scholarship list, detail, filter, compare | P1 |
| FR-003 | Funding priority and fit score calculation | P2 |
| RT-001 | Routes: /, /programs, /scholarships, /calendar, /compare | P1 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #004 — Program list page with filters
- [ ] #006 — Scholarships list with priority sorting
- [ ] #010 — Dashboard summary page

### Should Have (P2)
- [ ] #005 — Program detail page
- [ ] #008 — Deadline calendar view
- [ ] #009 — Fit score calculation with funding priority

### Nice to Have (P3)
- [ ] #007 — Program comparison view

## ✅ Epic Definition of Done

- [ ] All P1 stories merged
- [ ] Programs filterable by country, field, level, windowTag, fundingPriority
- [ ] Scholarships sorted by fundingPriority (KAUST first, LPDP last)
- [ ] Dashboard shows deadline countdown, progress bars, warning cards
- [ ] DEPRIORITIZED_EARLY_2027 programs hidden by default
- [ ] "Sembunyikan fallback LPDP" toggle works
- [ ] Integration tests pass for filter logic

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/page.tsx` — Dashboard
- `src/app/(app)/programs/` — Program list and detail
- `src/app/(app)/scholarships/page.tsx` — Scholarships list
- `src/app/(app)/calendar/page.tsx` — Deadline calendar
- `src/app/(app)/compare/page.tsx` — Comparison view

### Key Data Models
- `Program` — fundingPriority, fitScoreBase, windowTag, shortlistTier
- `Scholarship` — fundingPriority, fundingCategory
- `Deadline` — date, windowTag, confidence

### Integration Points
- Dashboard queries multiple models for aggregated stats
- Filter state may use URL params for shareability

## 🚫 Explicit Non-Goals
- Program recommendations engine
- Automatic deadline scraping from websites
- Dashboard customization/widget arrangement
- Deadline notifications/reminders

## 📊 Success Metrics
- Filter combinations return correct results
- Funding priority sorting is accurate
- Dashboard loads in < 2 seconds
- Warning cards appear for correct conditions

## 📎 Open Questions
- [ ] **[OPEN QUESTION]** (OQ-001a): IPK S1 ITB value needed for verified GPA warning card

## 🏷️ Labels
`epic`, `mvp-1`, `area-programs`, `area-ui`
