# GitHub Labels Plan

This document defines the labels to be created for the master-phd repository.

## How to Apply

Create these labels manually in GitHub Settings > Labels, or run the script below using GitHub CLI:

```bash
#!/bin/bash
# create-labels.sh
# Run with: gh label create "name" --description "desc" --color "color"

# Type Labels
gh label create "feature" --description "New functionality" --color "0E8A16"
gh label create "bug" --description "Something isn't working" --color "D73A4A"
gh label create "chore" --description "Maintenance, refactoring, docs" --color "FBCA04"
gh label create "research" --description "Investigation needed" --color "5319E7"
gh label create "epic" --description "Parent issue grouping stories" --color "3E4B9E"

# Priority Labels
gh label create "priority-P1" --description "Critical path, blocks other work" --color "B60205"
gh label create "priority-P2" --description "Important, should be done soon" --color "D93F0B"
gh label create "priority-P3" --description "Nice to have, can be deferred" --color "FBCA04"
gh label create "priority-P4" --description "Backlog/low priority" --color "C5DEF5"

# MVP Phase Labels
gh label create "mvp-1" --description "MVP 1: Auth, DB, Programs/Scholarships/Calendar" --color "0052CC"
gh label create "mvp-2" --description "MVP 2: Goals, Tasks, Kanban, Pipeline, Documents" --color "0052CC"
gh label create "mvp-3" --description "MVP 3: Prep modules, Study sessions, Mock tests" --color "0052CC"
gh label create "mvp-4" --description "MVP 4: Worker integration, Ingest API, Review queue" --color "0052CC"
gh label create "post-mvp" --description "Post-MVP enhancements" --color "C5DEF5"

# Area Labels
gh label create "area-auth" --description "Authentication/authorization" --color "1D76DB"
gh label create "area-programs" --description "Programs, scholarships, universities" --color "1D76DB"
gh label create "area-pm" --description "Project management (goals, tasks, kanban)" --color "1D76DB"
gh label create "area-prep" --description "Learning preparation modules" --color "1D76DB"
gh label create "area-worker" --description "AI worker integration" --color "1D76DB"
gh label create "area-ui" --description "Frontend/UI components" --color "1D76DB"
gh label create "area-api" --description "Backend API" --color "1D76DB"
gh label create "area-db" --description "Database/schema" --color "1D76DB"

# Status Labels (optional, for manual triage)
gh label create "needs-triage" --description "Needs review and prioritization" --color "EDEDED"
gh label create "blocked" --description "Blocked by external dependency" --color "000000"
gh label create "help-wanted" --description "Extra attention needed" --color "008672"
gh label create "good-first-issue" --description "Good for newcomers" --color "7057FF"
```

## Label Usage Guidelines

### When Creating Issues

1. **Always apply:**
   - One type label: `feature`, `bug`, `chore`, or `research`
   - One MVP phase label: `mvp-1`, `mvp-2`, `mvp-3`, `mvp-4`, or `post-mvp`
   - At least one area label

2. **Apply when known:**
   - Priority label based on PRD/roadmap importance
   - `epic` for parent issues

### Label Combinations

| Issue Type | Required Labels | Optional Labels |
|------------|-----------------|-----------------|
| Feature | `feature`, `mvp-X`, `area-*` | `priority-PX`, `epic` |
| Bug | `bug`, `area-*` | `priority-PX` |
| Chore | `chore`, `area-*` | `priority-PX` |
| Research | `research` | `area-*`, `priority-PX` |
| Epic | `epic`, `mvp-X` | `area-*` |

## Color Reference

| Category | Color | Hex |
|----------|-------|-----|
| Type - Feature | Green | `0E8A16` |
| Type - Bug | Red | `D73A4A` |
| Type - Chore | Yellow | `FBCA04` |
| Type - Research | Purple | `5319E7` |
| Type - Epic | Indigo | `3E4B9E` |
| Priority - P1 | Dark Red | `B60205` |
| Priority - P2 | Orange | `D93F0B` |
| Priority - P3 | Yellow | `FBCA04` |
| Priority - P4 | Light Blue | `C5DEF5` |
| MVP Phase | Blue | `0052CC` |
| Area | Light Blue | `1D76DB` |
| Status | Gray/Black | varies |
