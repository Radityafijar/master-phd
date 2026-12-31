---
trigger: glob
globs: "docs/prd/**/*.md, .github/ISSUE_TEMPLATE/**"
description: "PRD to implementation-ready GitHub issues skill — use when creating issues from PRD requirements"
---

# PRD to Issues Rule (Antigravity)

When working with PRD files or issue templates, follow the PRD to Issues skill.

**Main Skill**: `docs/agents/skills/prd-to-issues/SKILL.md`

## Key Requirements

1. **Traceability**: Every issue references PRD requirement ID (FR-xxx, NFR-xxx)

2. **Anti-Hallucination**:
   - Verify entities against `prisma/schema.prisma`
   - Verify routes against `docs/tech-spec.md`
   - Mark unknowns as `[OPEN QUESTION]`

3. **Acceptance Criteria**:
   - Given/When/Then format
   - Specific, testable values
   - Cover: happy path, errors, authorization, empty states

4. **Templates** in `docs/agents/skills/prd-to-issues/templates/`:
   - `issue-template.md`
   - `epic-template.md`
   - `ac-checklist.md`
