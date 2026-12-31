---
title: "[Epic] Authentication & Database Setup"
labels: ["epic", "mvp-1", "area-auth", "area-db"]
milestone: "MVP 1"
---

## 📋 Epic Reference
- **PRD Section**: 2. Tujuan Produk, 3. Persona, 7. Non-Fungsional
- **MVP Phase**: MVP 1
- **Epic Owner**: Owner

## 🎯 Epic Summary

Set up the foundational infrastructure for the application: PostgreSQL database with Prisma ORM, session-based authentication supporting Owner and Viewer roles, and initial seed data for programs and scholarships. This epic enables all subsequent features.

## 🔗 Related PRD Requirements

| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| PER-001a | Owner role with full CRUD and review approval | P1 |
| PER-001b | Viewer role with read-only access | P1 |
| NFR-001e | Hash password with argon2id/bcrypt | P1 |
| NFR-001f | Secure cookies (HttpOnly, Secure, SameSite=Lax) | P1 |
| NFR-001h | Input validation with Zod | P1 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #001 — Implement Prisma schema and migrations
- [ ] #002 — Implement session-based authentication
- [ ] #003 — Create seed data for programs/scholarships

## ✅ Epic Definition of Done

- [ ] All P1 stories merged and deployed
- [ ] Database migrations run successfully
- [ ] Owner can log in and access all pages
- [ ] Viewer can log in and access read-only pages
- [ ] Viewer cannot perform mutations (server rejects)
- [ ] Seed data populates programs, scholarships, deadlines
- [ ] Integration tests pass for auth flow

## 🔧 Technical Overview

### Key Components
- `prisma/schema.prisma` — Full database schema
- `src/lib/auth.ts` — Session management
- `src/lib/rbac.ts` — Role-based access control
- `prisma/seed.ts` — Seed script

### Key Data Models
- `User` — Email, passwordHash, role (OWNER/VIEWER)
- `Session` — Token hash, expiry, user relation
- `University`, `Program`, `Scholarship`, `Deadline`

### Integration Points
- All subsequent features depend on auth and database

## 🚫 Explicit Non-Goals
- OAuth/social login (not needed for 1-2 users)
- Password reset via email (manual process acceptable)
- Multi-tenancy

## 📊 Success Metrics
- Login/logout flow works without errors
- Role enforcement is complete (no unauthorized mutations)
- Seed data includes at least 20 programs, 10 scholarships

## 🏷️ Labels
`epic`, `mvp-1`, `area-auth`, `area-db`
