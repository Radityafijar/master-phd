---
title: "[Epic] Budget & Family Planning"
labels: ["epic", "mvp-2", "area-ui"]
milestone: "MVP 2"
---

## 📋 Epic Reference
- **PRD Section**: 4.8 Budget & Keluarga
- **MVP Phase**: MVP 2
- **Epic Owner**: Owner

## 🎯 Epic Summary

Track pre-departure budget and family support considerations: visa dependents, housing, maternity insurance, remote work rules by country. Helps planning for wife and baby.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-009a | Budget items totaled | P2 |
| FR-009b | Family matrix by country | P2 |

## 📦 Included Stories

### Should Have (P2)
- [ ] #022 — Budget tracking page
- [ ] #023 — Family support matrix by country

## ✅ Epic Definition of Done

- [ ] Budget page shows pre-departure expense categories
- [ ] Expenses can be added with amount and category
- [ ] Total calculated and displayed
- [ ] Family matrix shows per-country info from Program.familySupport

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/family/page.tsx` — Budget & family view

### Key Data Models
- `Program.familySupport` — Existing field with family support info
- Budget items may be stored in a simple JSON field or new model

### Integration Points
- Family matrix derives from shortlisted programs

## 🚫 Explicit Non-Goals
- Currency conversion
- Budget forecasting
- Visa application tracking

## 📎 Open Questions
- [ ] **[OPEN QUESTION]** (OQ-001c): Budget maksimum untuk biaya pra-keberangkatan

## 🏷️ Labels
`epic`, `mvp-2`, `area-ui`
