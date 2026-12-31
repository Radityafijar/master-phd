# Master-PhD GitHub Issues Index

This directory contains all GitHub issues as markdown files, ready for import into the repository.

## Quick Start

1. **Create labels** (required first):
   ```bash
   chmod +x create-labels.sh && ./create-labels.sh
   ```

2. **Create milestones** (required second):
   ```bash
   chmod +x create-milestones.sh && ./create-milestones.sh
   ```

3. **Import issues** (after labels and milestones):
   ```bash
   chmod +x import-issues.sh
   ./import-issues.sh              # Dry run to preview
   ./import-issues.sh --execute    # Actually create issues
   ```

## Issue Summary

| Category | Count | Directory |
|----------|-------|-----------|
| Epics | 11 | `epics/` |
| MVP 1 Stories | 10 | `mvp-1/` |
| MVP 2 Stories | 14 | `mvp-2/` |
| MVP 3 Stories | 8 | `mvp-3/` |
| MVP 4 Stories | 10 | `mvp-4/` |
| Research Tasks | 4 | `research/` |
| **Total** | **57** | |

## Epics

| File | Title | MVP | Priority |
|------|-------|-----|----------|
| `epic-01-auth-db-setup.md` | [Epic] Authentication & Database Setup | MVP 1 | P1 |
| `epic-02-program-research.md` | [Epic] Program & Scholarship Research | MVP 1 | P1 |
| `epic-03-project-management.md` | [Epic] Project Management (Goals, Tasks, Kanban) | MVP 2 | P1 |
| `epic-04-application-pipeline.md` | [Epic] Application Pipeline | MVP 2 | P1 |
| `epic-05-documents.md` | [Epic] Document Checklist | MVP 2 | P1 |
| `epic-06-budget-family.md` | [Epic] Budget & Family Planning | MVP 2 | P2 |
| `epic-07-prep-modules.md` | [Epic] Learning Preparation Modules | MVP 3 | P1 |
| `epic-08-supervisor-tracker.md` | [Epic] Supervisor Outreach Tracker | MVP 3 | P1 |
| `epic-09-worker-api.md` | [Epic] Worker API with HMAC Authentication | MVP 4 | P1 |
| `epic-10-review-queue.md` | [Epic] Review Queue & Audit Log | MVP 4 | P1 |
| `epic-11-settings.md` | [Epic] Settings & User Management | MVP 4 | P2 |

## MVP 1: Foundation (10 Stories)

| # | File | Title | Priority | Labels |
|---|------|-------|----------|--------|
| 001 | `001-database-schema.md` | Implement Prisma schema and migrations | P1 | area-db |
| 002 | `002-auth-session.md` | Implement session-based authentication | P1 | area-auth |
| 003 | `003-seed-data.md` | Create seed data for programs/scholarships | P1 | area-db |
| 004 | `004-programs-list.md` | Program list page with filters | P1 | area-programs, area-ui |
| 005 | `005-program-detail.md` | Program detail page | P2 | area-programs, area-ui |
| 006 | `006-scholarships-list.md` | Scholarship list page with funding priority | P1 | area-programs, area-ui |
| 007 | `007-program-comparison.md` | Program comparison view | P2 | area-programs, area-ui |
| 008 | `008-deadlines-list.md` | Deadline management with confidence indicator | P1 | area-programs, area-ui |
| 009 | `009-dashboard.md` | Dashboard with key metrics | P1 | area-ui |
| 010 | `010-layout-navigation.md` | App layout and navigation | P1 | area-ui |

## MVP 2: Project Management & Applications (14 Stories)

| # | File | Title | Priority | Labels |
|---|------|-------|----------|--------|
| 011 | `011-goals-milestones.md` | Goals and milestones CRUD | P1 | area-pm |
| 012 | `012-tasks-crud.md` | Tasks CRUD with status and priority | P1 | area-pm |
| 013 | `013-kanban-board.md` | Kanban board with drag-and-drop | P1 | area-pm, area-ui |
| 014 | `014-kanban-filters.md` | Kanban filtering by milestone/application | P2 | area-pm, area-ui |
| 015 | `015-gantt-timeline.md` | Gantt/timeline view with dependencies | P2 | area-pm, area-ui |
| 016 | `016-task-dependencies.md` | Task dependency management | P3 | area-pm |
| 017 | `017-application-crud.md` | Application CRUD and stage management | P1 | area-programs |
| 018 | `018-application-pipeline.md` | Application pipeline Kanban view | P1 | area-programs, area-ui |
| 019 | `019-application-history.md` | Application stage history tracking | P2 | area-programs, area-ui |
| 020 | `020-document-checklist.md` | Document checklist CRUD | P1 | area-pm |
| 021 | `021-document-workflow.md` | Document status workflow | P2 | area-pm, area-ui |
| 022 | `022-budget-tracking.md` | Budget tracking page | P2 | area-ui |
| 023 | `023-family-matrix.md` | Family support matrix by country | P2 | area-ui |
| 024 | `024-task-deadline-link.md` | Link tasks to deadlines | P2 | area-pm |

## MVP 3: Preparation & Supervisors (8 Stories)

| # | File | Title | Priority | Labels |
|---|------|-------|----------|--------|
| 025 | `025-prep-modules.md` | Prep modules CRUD with checklists | P1 | area-prep |
| 026 | `026-study-sessions.md` | Study session logging | P1 | area-prep |
| 027 | `027-weekly-hours.md` | Weekly study hours calculation | P2 | area-prep, area-ui |
| 028 | `028-mock-tests.md` | Mock test score recording | P1 | area-prep |
| 029 | `029-score-trends.md` | Score trend charts | P2 | area-prep, area-ui |
| 030 | `030-gre-indicator.md` | GRE requirement indicator on programs | P3 | area-programs, area-ui |
| 031 | `031-supervisor-crud.md` | Supervisor tracker CRUD | P1 | area-prep |
| 032 | `032-supervisor-workflow.md` | Supervisor outreach status workflow | P2 | area-prep, area-ui |

## MVP 4: Worker API & Review (10 Stories)

| # | File | Title | Priority | Labels |
|---|------|-------|----------|--------|
| 033 | `033-worker-client.md` | Worker client management | P1 | area-worker, area-auth |
| 034 | `034-hmac-verification.md` | HMAC signature verification middleware | P1 | area-worker, area-api, security |
| 035 | `035-research-jobs.md` | Research jobs CRUD | P1 | area-worker |
| 036 | `036-worker-job-polling.md` | Worker job polling endpoint | P1 | area-worker, area-api |
| 037 | `037-worker-job-claim.md` | Worker job claim with lease | P2 | area-worker, area-api |
| 038 | `038-worker-ingest.md` | Worker ingest endpoint | P1 | area-worker, area-api, security |
| 039 | `039-review-queue.md` | Review queue UI with diff view | P1 | area-worker, area-ui |
| 040 | `040-review-actions.md` | Review approve/reject/edit actions | P1 | area-worker |
| 041 | `041-audit-log.md` | Audit log tracking | P2 | area-worker, area-ui |
| 042 | `042-settings-page.md` | Settings page with user/worker management | P2 | area-auth, area-ui |

## Research Tasks

| ID | File | Title | MVP | Labels |
|----|------|-------|-----|--------|
| R01 | `R01-program-data.md` | [Research] Collect comprehensive program data | MVP 1 | area-programs |
| R02 | `R02-scholarship-data.md` | [Research] Collect scholarship and funding data | MVP 1 | area-programs |
| R03 | `R03-prep-checklists.md` | [Research] Create preparation checklists content | MVP 3 | area-prep |
| R04 | `R04-deadline-verification.md` | [Research] Verify and update deadline confidence levels | MVP 2 | area-programs |

## Dependency Graph

```
MVP 1 (Foundation)
├── #001 Database Schema
│   └── #002 Auth Session
│       └── All subsequent issues
│   └── #003 Seed Data
│       └── #004 Programs List
│           └── #005 Program Detail
│           └── #007 Program Comparison
│       └── #006 Scholarships List
│       └── #008 Deadlines List
│           └── #024 Task-Deadline Link
└── #009 Dashboard (requires #002, #004, #008)
└── #010 Layout Navigation (requires #002)

MVP 2 (Project Management)
├── #011 Goals/Milestones
│   └── #012 Tasks CRUD
│       └── #013 Kanban Board
│           └── #014 Kanban Filters
│       └── #016 Task Dependencies
│           └── #015 Gantt Timeline
│       └── #024 Task-Deadline Link
├── #017 Application CRUD
│   └── #018 Application Pipeline
│   └── #019 Application History
├── #020 Document Checklist
│   └── #021 Document Workflow
├── #022 Budget Tracking
└── #023 Family Matrix

MVP 3 (Preparation)
├── #025 Prep Modules
│   └── #026 Study Sessions
│       └── #027 Weekly Hours
│   └── #028 Mock Tests
│       └── #029 Score Trends
├── #030 GRE Indicator
├── #031 Supervisor CRUD
│   └── #032 Supervisor Workflow

MVP 4 (Worker API)
├── #033 Worker Client
│   └── #034 HMAC Verification
│       └── #035 Research Jobs
│           └── #036 Worker Job Polling
│               └── #037 Worker Job Claim
│           └── #038 Worker Ingest
│               └── #039 Review Queue
│                   └── #040 Review Actions
│                       └── #041 Audit Log
└── #042 Settings Page
```

## Open Questions Summary

| ID | Question | Affects |
|----|----------|---------|
| OQ-001a | Deadline Australia Awards 2027 intake kapan diumumkan | R04, deadlines |
| OQ-001c | Budget maksimum untuk biaya pra-keberangkatan | #022 Budget |

## Priority Distribution

| Priority | Count | Description |
|----------|-------|-------------|
| P1 (Critical) | 30 | Must-have for MVP milestone |
| P2 (High) | 18 | Should-have, important for completeness |
| P3 (Low) | 2 | Nice-to-have |

## Labels Reference

| Label | Description | Color |
|-------|-------------|-------|
| `epic` | Epic grouping issues | #7057ff |
| `feature` | New feature implementation | #0e8a16 |
| `chore` | Maintenance/setup tasks | #d4c5f9 |
| `research` | Research/data collection tasks | #c5def5 |
| `security` | Security-related changes | #d73a4a |
| `mvp-1` | MVP Phase 1 | #1d76db |
| `mvp-2` | MVP Phase 2 | #0052cc |
| `mvp-3` | MVP Phase 3 | #004080 |
| `mvp-4` | MVP Phase 4 | #002040 |
| `priority-P1` | Critical priority | #b60205 |
| `priority-P2` | High priority | #d93f0b |
| `priority-P3` | Low priority | #fbca04 |
| `area-auth` | Authentication | #bfdadc |
| `area-db` | Database | #bfdadc |
| `area-ui` | User interface | #bfdadc |
| `area-api` | API endpoints | #bfdadc |
| `area-programs` | Programs/scholarships | #bfdadc |
| `area-pm` | Project management | #bfdadc |
| `area-prep` | Prep modules | #bfdadc |
| `area-worker` | Worker integration | #bfdadc |
