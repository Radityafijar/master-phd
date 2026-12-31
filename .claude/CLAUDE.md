# Claude Code Instructions — master-phd

This project uses shared agent instructions. Import the main AGENTS.md:

@AGENTS.md

## Claude-Specific Notes

### Skills Location
Skills are in `docs/agents/skills/`. Key skill:
- `docs/agents/skills/prd-to-issues/SKILL.md` — PRD to GitHub issues

### Rules Location
Path-scoped rules are in `.claude/rules/`.

### Commands
- `/prd-to-issues` — Invoke the PRD to issues skill
