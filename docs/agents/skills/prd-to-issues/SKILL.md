# Skill: PRD to Implementation-Ready GitHub Issues

> **Purpose**: Guide AI coding agents in converting PRD requirements into complete, traceable, and implementation-ready GitHub issues with minimal hallucination.

## When to Use

- Creating GitHub issues from PRD/specification documents
- Breaking epics into implementable user stories
- Writing acceptance criteria for features
- Ensuring traceability between requirements and implementation

## Anti-Hallucination Rules (CRITICAL)

1. **Reference Only What Exists**: Only reference entities (models, fields, routes, components) that exist in:
   - `docs/prd/*.md` (PRD documents)
   - `docs/tech-spec.md` (Technical specification)
   - `prisma/schema.prisma` (Database schema)
   - Existing codebase files

2. **Mark Unknowns as Open Questions**: If information is missing or ambiguous:
   - Add `[OPEN QUESTION]` marker in the issue
   - Do NOT invent values, dates, or requirements
   - List what needs clarification before implementation

3. **Verify Before Writing**: Before creating any issue:
   - Read the relevant PRD section
   - Check the schema for data model alignment
   - Verify routes/pages exist in tech-spec
   - Cross-reference with roadmap phase

## Pre-Flight Checklist

Before generating any issue, the agent MUST:

```
□ Read docs/prd/prd.md (or relevant section)
□ Read docs/tech-spec.md (relevant sections)
□ Read prisma/schema.prisma
□ Identify the PRD requirement ID (FR-xxx, NFR-xxx)
□ Confirm the feature is in scope for target MVP phase
□ Check for dependencies on other issues/features
```

## Issue Structure Template

Every issue MUST follow this structure:

```markdown
## 📋 Requirement Reference
- **PRD Section**: [Section name and ID, e.g., "4.2 Riset Program & Beasiswa (FR-004)"]
- **Requirement ID**: FR-xxx or NFR-xxx
- **MVP Phase**: MVP 1 | MVP 2 | MVP 3 | MVP 4 | Post-MVP
- **Dependencies**: #issue-number or "None"

## 🎯 User Story
As a [persona from PRD: Owner | Viewer | Worker AI],
I want [goal aligned with PRD requirement],
So that [value/outcome from PRD].

## 📝 Description
[2-3 sentences describing what this feature does, referencing PRD terminology]

## ✅ Acceptance Criteria

### Happy Path
```gherkin
Given [precondition from PRD/schema]
When [user action]
Then [expected outcome with specific values]
```

### Edge Cases
```gherkin
Given [edge case condition]
When [action]
Then [expected behavior]
```

### Error Handling
```gherkin
Given [error condition]
When [action]
Then [error response with code/message]
```

## 🔧 Technical Scope

### Files to Create/Modify
- [ ] `path/to/file.ts` — [brief description]

### Data Model (from schema.prisma)
- Model: `ModelName`
- Key fields: `field1`, `field2`
- Relations: `RelatedModel`

### API Endpoints (if applicable)
- `METHOD /api/path` — [description]

### UI Components (if applicable)
- Route: `/page-path`
- Components: `ComponentName`

## 🚫 Out of Scope
- [Explicitly list what this issue does NOT cover]

## 🧪 Test Plan
- [ ] Unit tests for [specific logic]
- [ ] Integration tests for [API/data flow]
- [ ] E2E tests for [user journey]

## 📎 Open Questions
- [ ] [Question that needs PM/stakeholder input]

## 🏷️ Labels
`mvp-X`, `priority-PX`, `feature|bug|chore`, `area-xxx`
```

## INVEST Validation Checklist

Before finalizing any issue, verify:

- [ ] **Independent**: Can be developed without waiting for other unstarted work
- [ ] **Negotiable**: Implementation details can be discussed; goal is fixed
- [ ] **Valuable**: Delivers value to a specific persona from PRD
- [ ] **Estimable**: Team can estimate effort (small enough to reason about)
- [ ] **Small**: Completable in 1-3 days of focused work
- [ ] **Testable**: Every AC can be verified as pass/fail

If an issue fails INVEST, split it into smaller issues.

## Writing Effective Acceptance Criteria

### Rules for Agent-Ready ACs

| Rule | Bad Example | Good Example |
|------|-------------|--------------|
| **Testable** | "The page loads fast" | "The page loads in < 2s for 1000 programs" |
| **Specific** | "Show an error" | "Return 400 with `{\"error\": \"Invalid date range\"}`" |
| **Bounded** | "Users can filter and sort and search" | Three separate ACs, one per behavior |
| **Example-based** | "Handle special characters" | "A program name with `&` displays correctly" |

### Minimum AC Coverage

Every story MUST have at least:
1. **Happy Path**: The main success scenario
2. **Validation/Error Path**: Invalid input handling
3. **Authorization Path**: Who can/cannot perform the action (if applicable)
4. **Empty State**: What happens when there's no data

## Traceability Requirements

### In Issues
- Every issue references its PRD requirement ID
- Every AC maps to a testable requirement
- Dependencies are explicitly linked

### In Code (for implementing agents)
- Comments reference issue number: `// Implements #123`
- Test descriptions reference AC: `it('AC1: should return 400 for invalid date')`

## Sizing Guidelines

| Size | Scope | Example |
|------|-------|---------|
| **XS** | Single function/component tweak | Add field to existing form |
| **S** | One component or API endpoint | CRUD for single entity |
| **M** | Feature slice (UI + API + tests) | Filter component with API integration |
| **L** | Multiple connected features | Kanban board with drag-drop |
| **XL** | Too big — split required | "Build entire project management" |

## Labels Plan

### Priority Labels
- `priority-P1`: Critical path, blocks other work
- `priority-P2`: Important, should be done soon
- `priority-P3`: Nice to have, can be deferred
- `priority-P4`: Backlog/low priority

### Phase Labels
- `mvp-1`: Auth, DB, Program/Beasiswa/Kalender
- `mvp-2`: Goals, Tasks, Kanban, Gantt, Pipeline, Documents
- `mvp-3`: Prep modules, study sessions, mock tests
- `mvp-4`: Worker integration, ingest API, review queue

### Type Labels
- `feature`: New functionality
- `bug`: Something broken
- `chore`: Maintenance, refactoring, docs
- `research`: Investigation needed

### Area Labels
- `area-auth`: Authentication/authorization
- `area-programs`: Programs, scholarships, universities
- `area-pm`: Project management (goals, tasks, kanban)
- `area-prep`: Learning preparation modules
- `area-worker`: AI worker integration
- `area-ui`: Frontend/UI components
- `area-api`: Backend API

## Example: Converting PRD Section to Issue

### PRD Input (Section 4.1)
> **4.1 Dashboard Ringkasan**
> - Hitung mundur deadline terdekat dalam jendela target (WIB)
> - Progres tugas, dokumen, persiapan tes
> - Jumlah item menunggu review
> - Kartu peringatan: IPK belum terverifikasi, skor IELTS belum ada

### Generated Issue

```markdown
## 📋 Requirement Reference
- **PRD Section**: 4.1 Dashboard Ringkasan (FR-001)
- **Requirement ID**: FR-001
- **MVP Phase**: MVP 1
- **Dependencies**: #1 (Auth), #2 (Database schema)

## 🎯 User Story
As an **Owner**,
I want to see a summary dashboard with countdown to nearest deadline,
So that I can quickly assess my application progress and urgent items.

## 📝 Description
Dashboard page showing key metrics: deadline countdown (WIB timezone),
task/document/test prep progress bars, pending review count, and warning
cards for missing critical items (unverified GPA, missing IELTS score).

## ✅ Acceptance Criteria

### Happy Path
```gherkin
Given I am logged in as Owner
And there are 3 upcoming deadlines in my target window
When I visit the dashboard (/)
Then I see countdown to the nearest deadline in WIB timezone
And I see progress percentage for tasks, documents, and test prep
And I see count of items pending review
```

### Warning Cards
```gherkin
Given my profile has verifiedGpa = null
When I visit the dashboard
Then I see a warning card "IPK ITB belum terverifikasi"

Given I have no IELTS MockTest records
When I visit the dashboard
Then I see a warning card "Skor IELTS belum ada"
```

### Empty State
```gherkin
Given I have no deadlines in target window
When I visit the dashboard
Then I see "Tidak ada deadline dalam jendela target"
And the countdown section shows placeholder state
```

## 🔧 Technical Scope

### Files to Create/Modify
- [ ] `src/app/(app)/page.tsx` — Dashboard page component
- [ ] `src/components/dashboard/DeadlineCountdown.tsx`
- [ ] `src/components/dashboard/ProgressCards.tsx`
- [ ] `src/components/dashboard/WarningCards.tsx`
- [ ] `src/lib/queries/dashboard.ts` — Data fetching

### Data Model (from schema.prisma)
- Models: `Deadline`, `Task`, `Document`, `PrepModule`, `MockTest`, `ReviewItem`
- Key queries: deadlines by windowTag, task status counts, review item counts

### API Endpoints
- `GET /api/internal/dashboard` — Aggregated dashboard data

## 🚫 Out of Scope
- Deadline notifications/reminders (future feature)
- Dashboard customization/widget arrangement
- Export functionality

## 🧪 Test Plan
- [ ] Unit tests for countdown calculation logic
- [ ] Integration tests for dashboard data aggregation
- [ ] E2E test for dashboard page load with mock data

## 📎 Open Questions
- [NONE]

## 🏷️ Labels
`mvp-1`, `priority-P1`, `feature`, `area-ui`
```

## Templates Reference

See the `templates/` directory for:
- `issue-template.md` — Full issue template
- `epic-template.md` — Epic/parent issue template
- `ac-checklist.md` — Acceptance criteria checklist

## Related Documents

- `docs/prd/prd.md` — Product Requirements Document
- `docs/tech-spec.md` — Technical Specification
- `prisma/schema.prisma` — Database Schema
- `docs/prd/prep-checklists.md` — Learning prep checklists
- `docs/prd/roadmap.md` — Development roadmap
