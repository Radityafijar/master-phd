#!/bin/bash
# Create GitHub milestones for master-phd repository
# Run with: ./create-milestones.sh
# Requires: gh CLI authenticated with write access

set -e

REPO="Radityafijar/master-phd"

echo "Creating milestones for $REPO..."

# MVP 1: Auth, DB, Programs/Scholarships/Calendar
gh api repos/$REPO/milestones -f title="MVP 1" -f description="Auth (Owner + Viewer), skema DB, seed data v2, Program/Beasiswa/Kalender/Detail. Requirements: FR-001, FR-002, FR-003" -f state="open" 2>/dev/null || echo "MVP 1 milestone may already exist"

# MVP 2: Goals, Tasks, Kanban, Pipeline, Documents
gh api repos/$REPO/milestones -f title="MVP 2" -f description="Goals, Tasks, Kanban, Gantt, Pipeline aplikasi, Dokumen, Budget/Keluarga. Requirements: FR-004, FR-005, FR-006, FR-009" -f state="open" 2>/dev/null || echo "MVP 2 milestone may already exist"

# MVP 3: Prep Modules, Study Sessions, Mock Tests
gh api repos/$REPO/milestones -f title="MVP 3" -f description="Modul persiapan, checklist, log sesi, skor tryout, Supervisor tracker. Requirements: FR-007, FR-008" -f state="open" 2>/dev/null || echo "MVP 3 milestone may already exist"

# MVP 4: Worker Integration, Ingest API, Review Queue
gh api repos/$REPO/milestones -f title="MVP 4" -f description="Worker client, research jobs, ingest HMAC, review queue, audit log, Settings. Requirements: FR-010, FR-011, SEC-001" -f state="open" 2>/dev/null || echo "MVP 4 milestone may already exist"

echo "Milestones created successfully!"
