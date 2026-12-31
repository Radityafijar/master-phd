---
title: "[Epic] Application Pipeline"
labels: ["epic", "mvp-2", "area-programs"]
milestone: "MVP 2"
---

## 📋 Epic Reference
- **PRD Section**: 4.4 Pipeline Aplikasi per Program
- **MVP Phase**: MVP 2
- **Epic Owner**: Owner

## 🎯 Epic Summary

Track applications through their lifecycle: Researching → Shortlisted → Preparing → Ready to Submit → Submitted → Interview → Offer/Waitlisted/Rejected → Accepted/Declined/Withdrawn. Each stage transition is logged with timestamp and optional note.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-005a | Stage transition creates ApplicationStageEvent | P1 |
| FR-005b | Application detail shows stage history | P2 |
| FR-005c | Pipeline Kanban shows current stage | P1 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #017 — Application CRUD and stage management
- [ ] #018 — Application pipeline Kanban view

### Should Have (P2)
- [ ] #019 — Application stage history tracking

## ✅ Epic Definition of Done

- [ ] All P1 stories merged
- [ ] Application created from program detail page
- [ ] Stage transitions logged with timestamp
- [ ] Pipeline Kanban shows applications in stage columns
- [ ] Moving card updates stage and creates event
- [ ] Stage history visible in application detail

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/applications/page.tsx` — Pipeline Kanban
- `src/app/(app)/applications/[id]/page.tsx` — Application detail

### Key Data Models
- `Application` — programId, intake, stage (enum), fundingPlan
- `ApplicationStageEvent` — fromStage, toStage, note, changedAt

### Integration Points
- Application links to Program
- Application can have linked Tasks and Documents

## 🚫 Explicit Non-Goals
- Automatic stage advancement based on deadline
- Email notifications on stage change
- Multiple applications per program

## 📊 Success Metrics
- Stage transitions are auditable
- Pipeline view loads in < 2 seconds with 50 applications

## 🏷️ Labels
`epic`, `mvp-2`, `area-programs`
