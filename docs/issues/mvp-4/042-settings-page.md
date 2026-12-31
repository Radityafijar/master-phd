---
title: "Settings page with user/worker management"
labels: ["feature", "mvp-4", "priority-P2", "area-auth", "area-ui"]
milestone: "MVP 4"
---

## 📋 Requirement Reference
- **PRD Section**: 4.10 Pengaturan
- **Requirement ID**: FR-011a, FR-011b, FR-011c, FR-011d, FR-011e
- **MVP Phase**: MVP 4
- **Dependencies**: #002 (Auth), #033 (Worker client)

## 🎯 User Story
As an **Owner**,
I want a settings page to manage profile, users, and workers,
So that I can configure the application.

## 📝 Description
Build settings page with sections: Profile, Users (create Viewer), Worker Clients (list, create, rotate), and Data Export.

## ✅ Acceptance Criteria

### AC1: Settings Access
```gherkin
Given I am logged in as Owner
When I visit /settings
Then settings page loads with all sections
And navigation shows: Profile, Users, Workers, Export
```

### AC2: Viewer Cannot Access
```gherkin
Given I am logged in as Viewer
When I try to visit /settings
Then I am redirected to dashboard with error "Settings is Owner only"
```

### AC3: Profile Section
```gherkin
Given I am on settings page
When I view Profile section
Then I see my name and email
When I update name and save
Then name is updated
And success message shows
```

### AC4: Create Viewer Account
```gherkin
Given I am on Users section
When I click "Add Viewer"
And enter email: "viewer@example.com", name: "Viewer Name", password: "..."
Then Viewer user is created
And appears in users list with role VIEWER
```

### AC5: List Users
```gherkin
Given 2 users exist (1 Owner, 1 Viewer)
When I view Users section
Then both users are listed
And each shows: name, email, role
And Owner cannot delete themselves
```

### AC6: Worker Clients Section
```gherkin
Given I am on Workers section
When I view the section
Then existing worker clients are listed
And each shows: name, keyId, active status, created date
And "Create New" button is visible
```

### AC7: Create Worker Client
```gherkin
Given I click "Create New" worker
When I enter name and callback URL
Then worker client is created
And modal shows keyId and hmacSecret (once only)
And warning: "Copy this secret now. It won't be shown again."
```

### AC8: Rotate Worker Secret
```gherkin
Given worker client exists
When I click "Rotate Secret"
Then confirmation dialog shows
When I confirm
Then new secret is generated
And old secret is invalidated
And new secret is shown once
```

### AC9: Deactivate Worker
```gherkin
Given active worker client
When I click "Deactivate"
Then worker is deactivated (active = false)
And status shows "Inactive"
And worker API calls are rejected
```

### AC10: Data Export
```gherkin
Given I am on Export section
When I click "Export All Data (JSON)"
Then JSON file downloads containing:
  - Programs, Scholarships, Universities
  - Applications, Goals, Tasks
  - PrepModules, MockTests, StudySessions
  - Supervisors, Documents
```

### AC11: CSV Export
```gherkin
Given I am on Export section
When I click "Export Programs (CSV)"
Then CSV file downloads with program data
And each major entity type has its own export option
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/settings/page.tsx`
- [ ] `src/components/settings/ProfileSection.tsx`
- [ ] `src/components/settings/UsersSection.tsx`
- [ ] `src/components/settings/WorkersSection.tsx`
- [ ] `src/components/settings/ExportSection.tsx`
- [ ] `src/app/api/internal/export/route.ts`

### Export Logic
```typescript
async function exportAllData(userId: string) {
  const data = {
    exportedAt: new Date().toISOString(),
    programs: await prisma.program.findMany({ include: { university: true } }),
    scholarships: await prisma.scholarship.findMany(),
    applications: await prisma.application.findMany(),
    // ... etc
  };
  return JSON.stringify(data, null, 2);
}
```

## 🚫 Out of Scope
- User password change (use forgot password flow)
- Bulk user import
- Settings backup/restore
- Two-factor authentication setup

## 🧪 Test Plan
- [ ] E2E test for profile update
- [ ] E2E test for Viewer creation
- [ ] E2E test for worker client creation
- [ ] E2E test for secret rotation
- [ ] E2E test for data export

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-4`, `priority-P2`, `area-auth`, `area-ui`
