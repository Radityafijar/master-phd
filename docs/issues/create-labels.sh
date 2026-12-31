#!/bin/bash
# Create GitHub labels for master-phd repository
# Run with: ./create-labels.sh
# Requires: gh CLI authenticated with write access

set -e

REPO="Radityafijar/master-phd"

echo "Creating labels for $REPO..."

# Type Labels
gh label create "feature" --description "New functionality" --color "0E8A16" --repo "$REPO" --force 2>/dev/null || true
gh label create "chore" --description "Maintenance, refactoring, docs" --color "FBCA04" --repo "$REPO" --force 2>/dev/null || true
gh label create "research" --description "Investigation needed" --color "5319E7" --repo "$REPO" --force 2>/dev/null || true
gh label create "epic" --description "Parent issue grouping stories" --color "3E4B9E" --repo "$REPO" --force 2>/dev/null || true

# Priority Labels
gh label create "priority-P1" --description "Critical path, blocks other work" --color "B60205" --repo "$REPO" --force 2>/dev/null || true
gh label create "priority-P2" --description "Important, should be done soon" --color "D93F0B" --repo "$REPO" --force 2>/dev/null || true
gh label create "priority-P3" --description "Nice to have, can be deferred" --color "FBCA04" --repo "$REPO" --force 2>/dev/null || true
gh label create "priority-P4" --description "Backlog/low priority" --color "C5DEF5" --repo "$REPO" --force 2>/dev/null || true

# MVP Phase Labels
gh label create "mvp-1" --description "MVP 1: Auth, DB, Programs/Scholarships/Calendar" --color "0052CC" --repo "$REPO" --force 2>/dev/null || true
gh label create "mvp-2" --description "MVP 2: Goals, Tasks, Kanban, Pipeline, Documents" --color "0052CC" --repo "$REPO" --force 2>/dev/null || true
gh label create "mvp-3" --description "MVP 3: Prep modules, Study sessions, Mock tests" --color "0052CC" --repo "$REPO" --force 2>/dev/null || true
gh label create "mvp-4" --description "MVP 4: Worker integration, Ingest API, Review queue" --color "0052CC" --repo "$REPO" --force 2>/dev/null || true
gh label create "post-mvp" --description "Post-MVP enhancements" --color "C5DEF5" --repo "$REPO" --force 2>/dev/null || true

# Area Labels
gh label create "area-auth" --description "Authentication/authorization" --color "1D76DB" --repo "$REPO" --force 2>/dev/null || true
gh label create "area-programs" --description "Programs, scholarships, universities" --color "1D76DB" --repo "$REPO" --force 2>/dev/null || true
gh label create "area-pm" --description "Project management (goals, tasks, kanban)" --color "1D76DB" --repo "$REPO" --force 2>/dev/null || true
gh label create "area-prep" --description "Learning preparation modules" --color "1D76DB" --repo "$REPO" --force 2>/dev/null || true
gh label create "area-worker" --description "AI worker integration" --color "1D76DB" --repo "$REPO" --force 2>/dev/null || true
gh label create "area-ui" --description "Frontend/UI components" --color "1D76DB" --repo "$REPO" --force 2>/dev/null || true
gh label create "area-api" --description "Backend API" --color "1D76DB" --repo "$REPO" --force 2>/dev/null || true
gh label create "area-db" --description "Database/schema" --color "1D76DB" --repo "$REPO" --force 2>/dev/null || true

echo "Labels created successfully!"
