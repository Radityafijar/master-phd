---
paths:
  - "docs/prd/**"
  - ".github/ISSUE_TEMPLATE/**"
---

# PRD to Issues Rule

When working with PRD files or issue templates, follow the PRD to Issues skill.

**Main Skill**: Read `docs/agents/skills/prd-to-issues/SKILL.md`

## Key Requirements

1. **Traceability**: Every issue must reference a PRD requirement ID (FR-xxx, NFR-xxx)

2. **Anti-Hallucination**: 
   - Only reference entities from `prisma/schema.prisma`
   - Only reference routes from `docs/tech-spec.md`
   - Mark unknowns as `[OPEN QUESTION]`

3. **Acceptance Criteria**:
   - Use Given/When/Then format
   - Minimum 3 ACs: happy path, error, empty/edge state
   - Specific values, not subjective terms

4. **Templates**:
   - Issue: `docs/agents/skills/prd-to-issues/templates/issue-template.md`
   - Epic: `docs/agents/skills/prd-to-issues/templates/epic-template.md`
