---
title: "App layout and navigation"
labels: ["feature", "mvp-1", "priority-P1", "area-ui"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 7. Non-Fungsional
- **Requirement ID**: NFR-001a, NFR-001b
- **MVP Phase**: MVP 1
- **Dependencies**: #002 (Auth)

## 🎯 User Story
As an **authenticated user**,
I want a consistent navigation layout across all pages,
So that I can easily move between features.

## 📝 Description
Build the main app layout with sidebar navigation, header with user menu, and responsive mobile design. Navigation items based on user role.

## ✅ Acceptance Criteria

### AC1: Sidebar Navigation
```gherkin
Given I am logged in
When I view any app page
Then sidebar shows navigation items:
  - Dashboard
  - Programs
  - Scholarships
  - Deadlines
  - Tasks (MVP 2)
  - Applications (MVP 2)
  - Prep (MVP 3)
  - Settings (Owner only)
```

### AC2: Active State
```gherkin
Given I am on /programs
When I view the sidebar
Then "Programs" nav item is highlighted
And other items are not highlighted
```

### AC3: Mobile Navigation
```gherkin
Given I am on mobile viewport
When I view the app
Then sidebar is collapsed to hamburger menu
When I tap the hamburger icon
Then sidebar slides in as overlay
When I tap a nav item
Then sidebar closes and navigation occurs
```

### AC4: User Menu
```gherkin
Given I am logged in as "owner@example.com"
When I click on user avatar in header
Then dropdown shows:
  - User name and email
  - Role badge (Owner/Viewer)
  - "Settings" link (Owner only)
  - "Logout" button
```

### AC5: Settings Hidden for Viewer
```gherkin
Given I am logged in as Viewer
When I view navigation
Then "Settings" is not visible in sidebar
And "Settings" is not in user dropdown
```

### AC6: Breadcrumbs
```gherkin
Given I am on /programs/[id]
When I view the header
Then breadcrumbs show: Dashboard > Programs > [Program Name]
And each breadcrumb is clickable
```

### AC7: Page Transitions
```gherkin
Given I click a nav item
When navigation occurs
Then smooth fade/slide transition happens
And loading state shown if page takes > 500ms
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/layout.tsx` — Main layout
- [ ] `src/components/layout/Sidebar.tsx`
- [ ] `src/components/layout/Header.tsx`
- [ ] `src/components/layout/UserMenu.tsx`
- [ ] `src/components/layout/Breadcrumbs.tsx`
- [ ] `src/components/layout/MobileNav.tsx`

### State Management
- Current user from session context
- Sidebar collapsed state (localStorage)

## 🚫 Out of Scope
- Theme switching (dark/light)
- Internationalization
- Keyboard navigation shortcuts

## 🧪 Test Plan
- [ ] E2E test for navigation between pages
- [ ] E2E test for mobile nav toggle
- [ ] E2E test for user menu
- [ ] Visual regression test for sidebar states

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P1`, `area-ui`
