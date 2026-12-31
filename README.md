# master-phd

**Grad School Project Management & Research Hub** — Full-stack Next.js application for managing Master's/PhD study-abroad planning, applications, and research tracking.

## Project Status

🚧 **In Development** — MVP 1 is on `main`. The UI now follows the AI Studio mockup, wired to Prisma and session auth.

## Local setup

1. Copy environment variables:

```bash
cp .env.example .env
```

2. Start PostgreSQL and set `DATABASE_URL`. Example:

```bash
createdb master_phd
```

3. Install, migrate, and seed:

```bash
npm install
npx prisma migrate dev
npx prisma db seed
npm run dev
```

Required env vars: `DATABASE_URL`, `APP_URL`, `SESSION_SECRET`, `OWNER_EMAIL`, `OWNER_INITIAL_PASSWORD`. Optional local Viewer bootstrap: `VIEWER_EMAIL`, `VIEWER_INITIAL_PASSWORD`. Set `COOKIE_SECURE=true` behind HTTPS.

Default local accounts after seed (from `.env.example`):
- Owner: `owner@example.com` / `change-me` (or the values you set)
- Viewer: `viewer@example.com` / `change-me`

`OWNER_INITIAL_PASSWORD` and `VIEWER_INITIAL_PASSWORD` are used only when that user is first created. Later `prisma db seed` runs update name/role if needed and never overwrite an existing password. Change a password from Pengaturan after the first login.

Useful commands: `npm run lint`, `npm run typecheck`, `npm test`, `npm run test:e2e`, `npm run build`.

Production on a VPS: set `.env`, run `npx prisma migrate deploy && npx prisma db seed && npm run build && npm start`, then proxy nginx to the Node process. Worker signing is documented in `docs/worker-guide.md`.

## Stack

- **Frontend**: Next.js (App Router, TypeScript)
- **Backend**: Next.js Route Handlers
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: Session-based (email/password)
- **Worker Integration**: HMAC-signed ingest API

## Documentation

| Document | Description |
|----------|-------------|
| [`docs/prd/prd.md`](docs/prd/prd.md) | Product Requirements Document (Indonesian) |
| [`docs/tech-spec.md`](docs/tech-spec.md) | Technical Specification |
| [`prisma/schema.prisma`](prisma/schema.prisma) | Database Schema |
| [`docs/prd/roadmap.md`](docs/prd/roadmap.md) | Development Roadmap |
| [`docs/prd/prep-checklists.md`](docs/prd/prep-checklists.md) | Learning Prep Checklists |

## For AI Coding Agents

This repository is configured for cross-agent development with Claude Code, Cursor/Grok Build, and Google Antigravity.

### Generating GitHub Issues from PRD

**Step 1**: Read the agent instructions
- All agents: [`AGENTS.md`](AGENTS.md)
- Claude Code: [`.claude/CLAUDE.md`](.claude/CLAUDE.md)
- Cursor/Grok Build: [`.cursor/rules/`](.cursor/rules/)

**Step 2**: Read the PRD-to-Issues skill
- Main skill: [`docs/agents/skills/prd-to-issues/SKILL.md`](docs/agents/skills/prd-to-issues/SKILL.md)

**Step 3**: Generate issues
```
# Claude Code
/prd-to-issues
# Then: "Create issues for FR-001 (Dashboard)"

# Cursor/Grok Build  
@prd-to-issues
# Then: "Create issues for FR-001 (Dashboard)"

# Antigravity
# Reference: docs/agents/skills/prd-to-issues/SKILL.md
# Then: "Create issues for FR-001 (Dashboard)"
```

### Key Anti-Hallucination Rules

1. **Verify before referencing** — Check `prisma/schema.prisma` for models, `docs/tech-spec.md` for routes
2. **Mark unknowns** — Use `[OPEN QUESTION]` for missing information
3. **Stay in scope** — Each issue does ONE thing with explicit out-of-scope list

### Issue Templates

GitHub issue templates are configured in `.github/ISSUE_TEMPLATE/`:
- `feature.yml` — New features/stories
- `epic.yml` — Parent issues for grouping
- `bug.yml` — Bug reports
- `research.yml` — Investigation tasks

## Agent Configuration Paths

| Tool | Rules | Skills | Docs |
|------|-------|--------|------|
| **Claude Code** | `.claude/CLAUDE.md`, `.claude/rules/*.md` | `.claude/skills/<name>/SKILL.md` | [Memory docs](https://docs.anthropic.com/en/docs/claude-code/memory) |
| **Cursor/Grok Build** | `.cursor/rules/*.mdc`, `AGENTS.md` | `.cursor/skills/<name>/SKILL.md` | [Rules docs](https://docs.grok.com/build/agents-window/rules.md) |
| **Antigravity** | `AGENTS.md`, `.agents/rules/*.md` | `.agents/skills/<name>/SKILL.md` | [Rules docs](https://antigravity.google/docs/rules/) |

All three tools read `AGENTS.md` at the repository root.

## Project Structure

```
master-phd/
├── AGENTS.md                    # Cross-agent instructions (all tools read this)
├── docs/
│   ├── prd/
│   │   ├── prd.md               # Main PRD with requirement IDs
│   │   ├── roadmap.md           # Development phases
│   │   ├── prep-checklists.md   # Learning prep details
│   │   └── ai-studio-prompt.md  # UI mockup prompt
│   ├── tech-spec.md             # Technical specification
│   ├── github-labels.md         # Label definitions
│   └── agents/
│       └── skills/
│           └── prd-to-issues/   # Main skill (single source of truth)
│               ├── SKILL.md
│               └── templates/
├── prisma/
│   └── schema.prisma            # Database schema
├── .github/
│   └── ISSUE_TEMPLATE/          # GitHub issue forms
├── .cursor/                     # Cursor/Grok Build config
│   ├── rules/
│   └── skills/
├── .claude/                     # Claude Code config
│   ├── CLAUDE.md
│   └── rules/
└── .agents/                     # Antigravity config
    ├── rules/
    └── skills/
```

## Labels

See [`docs/github-labels.md`](docs/github-labels.md) for the complete labels plan.

## License

Private project — not for distribution.
