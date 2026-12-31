---
title: "Deadline management with confidence indicator"
labels: ["feature", "mvp-1", "priority-P1", "area-programs", "area-ui"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 4.2 Riset Program & Beasiswa
- **Requirement ID**: FR-002c, FR-002d, FR-002e
- **MVP Phase**: MVP 1
- **Dependencies**: #001 (Schema), #003 (Seed data)

## 🎯 User Story
As an **Owner or Viewer**,
I want to view all deadlines with their confidence level,
So that I can plan my applications around verified dates.

## 📝 Description
Build deadlines page showing all application deadlines, scholarship deadlines, and intake dates. Display confidence indicator (HIGH_OFFICIAL, MEDIUM_CONTACTED, ESTIMATED_PREVIOUS_CYCLE) with appropriate warnings.

## ✅ Acceptance Criteria

### AC1: Deadlines Listed
```gherkin
Given 20 deadlines exist
When I visit /deadlines
Then all deadlines are displayed in chronological order
And each shows: date, title, program/scholarship name, confidence badge
```

### AC2: Confidence Badge Colors
```gherkin
Given deadlines with different confidence levels
When displayed
Then HIGH_OFFICIAL: green badge "Resmi"
And MEDIUM_CONTACTED: yellow badge "Dikonfirmasi"
And ESTIMATED_PREVIOUS_CYCLE: orange badge with warning "Perkiraan"
```

### AC3: Estimated Deadline Warning
```gherkin
Given deadline has confidence = ESTIMATED_PREVIOUS_CYCLE
When displayed
Then warning icon appears
And tooltip shows "Tanggal ini berdasarkan siklus sebelumnya. Silakan verifikasi dengan sumber resmi."
```

### AC4: Filter by Window Tag
```gherkin
Given deadlines with different windowTags
When I filter by "TARGET_NOV_2027"
Then only deadlines with that windowTag are shown
```

### AC5: Filter by Confidence
```gherkin
Given deadlines with different confidence levels
When I filter by "Hanya resmi"
Then only HIGH_OFFICIAL deadlines are shown
```

### AC6: Upcoming Deadlines First
```gherkin
Given deadlines in various dates
When I view the list
Then deadlines are sorted by date ascending (soonest first)
And past deadlines are grayed out or in separate section
```

### AC7: Link to Program
```gherkin
Given deadline is linked to program "KAUST MS CS"
When I click the program link
Then I navigate to /programs/[kaust-id]
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/deadlines/page.tsx`
- [ ] `src/components/deadlines/DeadlineCard.tsx`
- [ ] `src/components/deadlines/ConfidenceBadge.tsx`
- [ ] `src/lib/queries/deadlines.ts`

### Data Model
- **Deadline**: date, title, windowTag, confidence, programId, scholarshipId

### API Endpoints
- `GET /api/internal/deadlines?windowTag=...&confidence=...`

## 🚫 Out of Scope
- Calendar view (post-MVP)
- Deadline notifications
- Deadline creation by user (worker/admin only)

## 🧪 Test Plan
- [ ] Integration test for deadline filtering
- [ ] E2E test for confidence badge display
- [ ] E2E test for chronological sorting

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P1`, `area-programs`, `area-ui`
