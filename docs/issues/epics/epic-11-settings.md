---
title: "[Epic] Settings & User Management"
labels: ["epic", "mvp-4", "area-auth", "area-ui"]
milestone: "MVP 4"
---

## 📋 Epic Reference
- **PRD Section**: 4.10 Pengaturan
- **MVP Phase**: MVP 4
- **Epic Owner**: Owner

## 🎯 Epic Summary

Settings page for profile editing, Viewer account management, WorkerClient management (create, rotate keys), and data export.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-011a | Profile editing | P2 |
| FR-011b | Create Viewer account | P2 |
| FR-011c | Create WorkerClient with keyId and secret | P1 |
| FR-011d | Rotate WorkerClient secret | P2 |
| FR-011e | Export data (JSON/CSV) | P3 |

## 📦 Included Stories

### Should Have (P2)
- [ ] #042 — Settings page with user/worker management

## ✅ Epic Definition of Done

- [ ] Settings page accessible to Owner only
- [ ] Profile (name, email) editable
- [ ] Can create Viewer user
- [ ] Can create WorkerClient (keyId + secret shown once)
- [ ] Can rotate WorkerClient secret
- [ ] Export generates JSON/CSV of main entities

## 🔧 Technical Overview

### Key Components
- `src/app/(app)/settings/page.tsx` — Settings page

### Key Data Models
- `User` — profile updates
- `WorkerClient` — creation, secret rotation

### Integration Points
- WorkerClient secret encryption uses APP_ENCRYPTION_KEY
- Export queries multiple tables

## 🚫 Explicit Non-Goals
- Bulk user import
- API key management (beyond WorkerClient)
- Settings sync across devices

## 📊 Success Metrics
- WorkerClient secret is never logged or stored in plain text
- Export includes all user data for portability

## 🏷️ Labels
`epic`, `mvp-4`, `area-auth`, `area-ui`
