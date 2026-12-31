---
title: "[Epic] Supervisor Outreach Tracker"
labels: ["epic", "mvp-3", "area-prep"]
milestone: "MVP 3"
---

## 📋 Epic Reference
- **PRD Section**: 4.7 Supervisor Tracker
- **MVP Phase**: MVP 3
- **Epic Owner**: Owner

## 🎯 Epic Summary

Track potential supervisor outreach: contact status, last contact date, next action items. Essential for PhD applications where supervisor support is crucial.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-008a | Supervisor list with outreachStatus, lastContactAt, nextAction | P1 |
| FR-008b | Status transition with date logging | P2 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #031 — Supervisor tracker CRUD

### Should Have (P2)
- [ ] #032 — Supervisor outreach status workflow

## ✅ Epic Definition of Done

- [ ] All P1 stories merged
- [ ] Supervisors linked to University
- [ ] Outreach status: NOT_CONTACTED → EMAIL_SENT → FOLLOW_UP_SENT → REPLIED_POSITIVE → INTERVIEW_SCHEDULED → DECLINED
- [ ] lastContactAt updated on status change
- [ ] nextAction field for follow-up planning

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/supervisors/page.tsx` — Supervisor list

### Key Data Models
- `Supervisor` — name, universityId, department, researchAreas, profileUrl, email, fitNote, outreachStatus (enum), lastContactAt, nextAction

### Integration Points
- Supervisor links to University
- May link to Program for specific lab/research group

## 🚫 Explicit Non-Goals
- Email integration/sending
- Automatic follow-up reminders
- Research paper parsing

## 📊 Success Metrics
- All outreach statuses supported
- Status changes logged with timestamp

## 🏷️ Labels
`epic`, `mvp-3`, `area-prep`
