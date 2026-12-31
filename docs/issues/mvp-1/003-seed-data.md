---
title: "Create seed data for programs/scholarships"
labels: ["chore", "mvp-1", "priority-P1", "area-db"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 4.2 Riset Program & Beasiswa
- **Requirement ID**: FR-002, FR-003
- **MVP Phase**: MVP 1
- **Dependencies**: #001 (Database schema)

## 🎯 User Story
As a **developer**,
I want seed data for programs and scholarships,
So that I can test the application with realistic data.

## 📝 Description
Create seed script that populates universities, programs, scholarships, deadlines, and their relationships. Use external keys for idempotent upserts. Include funding priority data for all entries.

## ✅ Acceptance Criteria

### AC1: Seed Script Runs
```gherkin
Given database is migrated
When I run `npx prisma db seed`
Then script completes without errors
```

### AC2: Universities Seeded
```gherkin
Given seed has run
When I query universities
Then at least 15 universities exist
And each has: externalKey, name, country, region
```

### AC3: Programs Seeded
```gherkin
Given seed has run
When I query programs
Then at least 20 programs exist
And each has: externalKey, universityId, name, level, field, fundingPriority
And each links to a valid university
```

### AC4: Scholarships Seeded
```gherkin
Given seed has run
When I query scholarships
Then at least 10 scholarships exist
And KAUST Fellowship has fundingPriority = 1
And LPDP has fundingPriority = 6
```

### AC5: Deadlines Seeded
```gherkin
Given seed has run
When I query deadlines
Then at least 15 deadlines exist
And each has: date, title, windowTag
And estimated deadlines have confidence = ESTIMATED_PREVIOUS_CYCLE
```

### AC6: Idempotent Upsert
```gherkin
Given seed has already run once
When I run `npx prisma db seed` again
Then no duplicate entries are created
And existing entries are updated with new data
```

### AC7: Funding Priority Distribution
```gherkin
Given seed has run
When I group scholarships by fundingPriority
Then:
  - Priority 1: KAUST, MBZUAI, QU, Khalifa fellowships
  - Priority 2: Australia Awards, Swedish Institute, Erasmus Mundus
  - Priority 3: TU Delft van Effen, ETH, EPFL scholarships
  - Priority 4: Partial scholarships (DTU waiver, etc.)
  - Priority 5: BPI
  - Priority 6: LPDP
```

## 🔧 Technical Scope

### Files to Create
- [ ] `prisma/seed.ts` — Seed script
- [ ] `seed/seed-data.json` — Seed data file

### Data Model
- University, Program, Scholarship, ProgramScholarship, Deadline, Requirement

### Commands
```bash
npx prisma db seed
```

## 🚫 Out of Scope
- Complete real-world data (use representative sample)
- Supervisor data (MVP 3)
- User accounts (created separately)

## 🧪 Test Plan
- [ ] Seed runs successfully on fresh database
- [ ] Seed is idempotent (can run twice)
- [ ] Foreign key relations are valid
- [ ] Funding priority values match PRD table

## 📎 Open Questions
None

## 🏷️ Labels
`chore`, `mvp-1`, `priority-P1`, `area-db`
