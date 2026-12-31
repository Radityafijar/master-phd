---
title: "Implement Prisma schema and migrations"
labels: ["feature", "mvp-1", "priority-P1", "area-db"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 4. Fitur (all models)
- **Requirement ID**: All FR-xxx (foundation)
- **MVP Phase**: MVP 1
- **Dependencies**: None (first issue)

## 🎯 User Story
As a **developer**,
I want the complete database schema implemented with Prisma,
So that all features have their data models ready.

## 📝 Description
Implement the full Prisma schema from `prisma/schema.prisma` including all models for auth, research data, project management, prep modules, and worker integration. Create initial migration and validate schema.

## ✅ Acceptance Criteria

### AC1: Schema Validates
```gherkin
Given the prisma/schema.prisma file exists
When I run `npx prisma validate`
Then validation passes with no errors
```

### AC2: Migration Generates
```gherkin
Given the schema is valid
When I run `npx prisma migrate dev --name init`
Then migration files are created in prisma/migrations/
And database tables are created
```

### AC3: All Models Present
```gherkin
Given the migration has run
When I inspect the database
Then these tables exist: User, Session, University, Program, Scholarship, ProgramScholarship, Deadline, Requirement, Source, Goal, Milestone, Task, TaskDependency, ChecklistItem, Application, ApplicationStageEvent, Document, Supervisor, PrepModule, StudySession, MockTest, WorkerClient, ResearchJob, WebhookDelivery, IngestBatch, ReviewItem, AuditLog, RequestNonce
```

### AC4: Enums Defined
```gherkin
Given the schema
When I check enum definitions
Then these enums exist: Role, ReviewStatus, Confidence, WindowTag, TaskStatus, Priority, ApplicationStage, DocumentStatus, OutreachStatus, PrepType, ResearchJobStatus, IngestEntity, IngestOperation
```

### AC5: Relations Valid
```gherkin
Given Program model
When I check relations
Then Program has: university (University), requirements (Requirement[]), deadlines (Deadline[]), applications (Application[]), scholarships (ProgramScholarship[])
```

## 🔧 Technical Scope

### Files to Create/Modify
- [ ] `prisma/schema.prisma` — Full schema (already exists, validate)
- [ ] `prisma/migrations/` — Initial migration

### Data Model
All models from schema.prisma as documented in tech-spec.md

### Commands
```bash
npx prisma validate
npx prisma migrate dev --name init
npx prisma generate
```

## 🚫 Out of Scope
- Seed data (separate issue #003)
- Application code using the schema
- Database optimization/indexes (beyond schema defaults)

## 🧪 Test Plan
- [ ] Schema validation passes
- [ ] Migration creates all tables
- [ ] Prisma Client generates without errors
- [ ] Can connect to database and query empty tables

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P1`, `area-db`
