---
title: "[Epic] Learning Preparation Modules"
labels: ["epic", "mvp-3", "area-prep"]
milestone: "MVP 3"
---

## 📋 Epic Reference
- **PRD Section**: 4.6 Modul Persiapan Belajar
- **MVP Phase**: MVP 3
- **Epic Owner**: Owner

## 🎯 Epic Summary

Track learning preparation for IELTS, TOEFL, GRE, SOP writing, research proposal, LoR coordination, and supervisor outreach. Each module has checklists, study session logging, and mock test score tracking with trend visualization.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-007a | Checklist per module from prep-checklists.md | P1 |
| FR-007b | Study session logging | P1 |
| FR-007c | Weekly total hours calculation | P2 |
| FR-007d | Mock test score recording | P1 |
| FR-007e | Score trend chart | P2 |
| FR-007f | GRE requirement indicator on programs | P3 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #025 — Prep modules CRUD with checklists
- [ ] #026 — Study session logging
- [ ] #028 — Mock test score recording

### Should Have (P2)
- [ ] #027 — Weekly study hours calculation
- [ ] #029 — Score trend charts

### Nice to Have (P3)
- [ ] #030 — GRE requirement indicator on programs

## ✅ Epic Definition of Done

- [ ] All P1 stories merged
- [ ] Modules: IELTS, TOEFL, GRE, SOP, Research Proposal, LoR, Supervisor Outreach, LPDP
- [ ] Checklists match prep-checklists.md content
- [ ] Study sessions logged with date, duration, focus, notes
- [ ] Mock tests store overall + section scores (e.g., IELTS bands)
- [ ] Dashboard shows prep progress

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/prep/page.tsx` — Module list
- `src/app/(app)/prep/[moduleId]/page.tsx` — Module detail

### Key Data Models
- `PrepModule` — type (enum), title, targetScore, targetDate, status
- `ChecklistItem` — prepModuleId, title, done
- `StudySession` — prepModuleId, startedAt, durationMin, focus, notes
- `MockTest` — prepModuleId, testType, takenAt, overall, sectionScores (JSON)

### Integration Points
- PrepModule can have linked Tasks
- Dashboard aggregates prep progress

## 🚫 Explicit Non-Goals
- Spaced repetition system
- AI-powered study recommendations
- Integration with test prep platforms (Magoosh, etc.)
- Flashcard system

## 📊 Success Metrics
- IELTS score trend shows per-band progress toward 7.0
- Weekly hours calculation is accurate
- Checklists match official prep-checklists.md

## 🏷️ Labels
`epic`, `mvp-3`, `area-prep`
