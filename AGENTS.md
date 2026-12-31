# Agent Instructions — master-phd

This repository contains the full-stack Next.js application for Raditya's Master's/PhD study-abroad planning and project management system.

## Project Context

**Stack**: Next.js (App Router, TypeScript) + PostgreSQL + Prisma
**Purpose**: Track programs, scholarships, deadlines, applications, prep work, and integrate with AI research workers
**Language**: Indonesian UI, English code/docs

## Essential Reading Before Any Task

Before writing any code or creating any issue, read these documents:

1. **PRD**: `docs/prd/prd.md` — Product requirements in Indonesian
2. **Tech Spec**: `docs/tech-spec.md` — Architecture and API design
3. **Schema**: `prisma/schema.prisma` — Database models and relations
4. **Roadmap**: `docs/prd/roadmap.md` — MVP phases and timeline

## Skills Available

### PRD to Issues Skill
Location: `docs/agents/skills/prd-to-issues/SKILL.md`

Use this skill when:
- Creating GitHub issues from PRD requirements
- Writing acceptance criteria for features
- Breaking epics into implementable stories
- Ensuring traceability between requirements and implementation

**How to invoke**:
- Claude Code: `/prd-to-issues` or read the SKILL.md directly
- Cursor/Grok Build: `/prd-to-issues` or `@prd-to-issues`
- Antigravity: Reference `docs/agents/skills/prd-to-issues/SKILL.md`

## Coding Conventions

### TypeScript
- Use strict mode
- Prefer `type` over `interface` for object shapes
- Use Zod for runtime validation
- Named exports preferred over default exports

### React / Next.js
- Use Server Components by default
- Client Components only when needed (interactivity, hooks)
- Use `next/navigation` for routing
- Follow App Router conventions

### Database / Prisma
- Use transactions for multi-table operations
- Always handle relations explicitly
- Use `externalKey` for external references (not database IDs)

### API Design
- Internal APIs under `/api/internal/` — session-based auth
- Worker APIs under `/api/worker/` — HMAC signature auth
- Use Zod schemas for request/response validation
- Return structured errors: `{ error: "message" }`

### Testing
- Unit tests for business logic
- Integration tests for API endpoints
- E2E tests for critical user flows

## Anti-Hallucination Rules

**CRITICAL**: These rules prevent generating incorrect code or requirements.

1. **Verify Before Referencing**
   - Check `prisma/schema.prisma` before using any model/field name
   - Check `docs/tech-spec.md` before referencing any route
   - Check `docs/prd/prd.md` before citing any requirement

2. **Mark Unknowns**
   - If information is missing, add `[OPEN QUESTION]` marker
   - Do NOT invent dates, values, or requirements
   - Ask for clarification rather than guessing

3. **Stay in Scope**
   - Each issue/PR should do ONE thing
   - Reference the specific PRD requirement ID
   - List what is explicitly OUT of scope

## Issue Creation Guidelines

When creating GitHub issues:

1. **Always include requirement traceability**
   - PRD section reference
   - Requirement ID (FR-xxx or NFR-xxx)
   - MVP phase

2. **Write testable acceptance criteria**
   - Use Given/When/Then format
   - Include specific values, not vague descriptions
   - Cover: happy path, errors, authorization, empty states

3. **Define technical scope**
   - Files to create/modify
   - Relevant schema models
   - API endpoints involved

4. **Be explicit about boundaries**
   - Out of scope list
   - Dependencies on other issues
   - Open questions that need answers

See `docs/agents/skills/prd-to-issues/SKILL.md` for the full skill documentation and templates.

## Project Structure

```
master-phd/
├── docs/
│   ├── prd/              # Product documentation
│   │   ├── prd.md        # Main PRD
│   │   ├── tech-spec.md  # Technical specification
│   │   ├── roadmap.md    # Development roadmap
│   │   └── prep-checklists.md
│   └── agents/
│       └── skills/       # Cross-agent skills
├── prisma/
│   ├── schema.prisma     # Database schema
│   ├── migrations/
│   └── seed.ts
├── src/
│   ├── app/              # Next.js App Router
│   ├── components/
│   └── lib/
├── .github/
│   └── ISSUE_TEMPLATE/   # Issue templates
├── .cursor/              # Cursor/Grok Build rules
├── .claude/              # Claude Code rules
├── .agents/              # Antigravity rules
└── AGENTS.md             # This file
```

## Related Documentation

- [PRD to Issues Skill](docs/agents/skills/prd-to-issues/SKILL.md)
- [Issue Template](docs/agents/skills/prd-to-issues/templates/issue-template.md)
- [Epic Template](docs/agents/skills/prd-to-issues/templates/epic-template.md)
- [AC Checklist](docs/agents/skills/prd-to-issues/templates/ac-checklist.md)
