# Epic Template

Use this template for epics that group multiple related stories/features.

---

## 📋 Epic Reference
- **PRD Section**: [Section number and title]
- **MVP Phase**: [MVP 1 | MVP 2 | MVP 3 | MVP 4]
- **Epic Owner**: [Owner | assignee if known]

## 🎯 Epic Summary
[One paragraph describing the epic's overall goal and value proposition, using PRD terminology]

## 🔗 Related PRD Requirements
| Requirement ID | Description | Priority |
|----------------|-------------|----------|
| FR-xxx | [Brief description] | P1 |
| FR-xxx | [Brief description] | P2 |
| NFR-xxx | [Brief description] | P2 |

## 📦 Included Stories

### Must Have (P1)
- [ ] #xxx — [Story title]
- [ ] #xxx — [Story title]

### Should Have (P2)
- [ ] #xxx — [Story title]
- [ ] #xxx — [Story title]

### Nice to Have (P3)
- [ ] #xxx — [Story title]

## ✅ Epic Definition of Done

The epic is complete when:
- [ ] All P1 stories are merged and deployed
- [ ] All P2 stories are merged and deployed (or explicitly deferred with justification)
- [ ] Integration tests pass for the feature area
- [ ] Documentation is updated (if user-facing)
- [ ] No critical bugs in the feature area

## 🔧 Technical Overview

### Key Components
- [Component/module 1]: [Purpose]
- [Component/module 2]: [Purpose]

### Key Data Models
From `prisma/schema.prisma`:
- `Model1` — [What it represents]
- `Model2` — [What it represents]

### Integration Points
- [How this epic integrates with other parts of the system]

## 🚫 Explicit Non-Goals
- [What this epic does NOT include, even if it seems related]

## 📊 Success Metrics
How we know this epic is successful:
- [Metric 1, e.g., "Users can complete X flow without errors"]
- [Metric 2, e.g., "Page loads in < 2s"]

## 📎 Open Questions at Epic Level
- [ ] **[OPEN QUESTION]**: [Question affecting multiple stories]

## 🏷️ Labels
`epic`, `mvp-X`, `area-xxx`

---

## Notes for Story Breakdown

When creating child stories from this epic:
1. Each story should be independently deployable
2. Stories should follow vertical slicing (UI + API + tests)
3. Each story must have its own acceptance criteria
4. Avoid dependencies between stories within the same sprint where possible
