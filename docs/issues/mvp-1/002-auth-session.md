---
title: "Implement session-based authentication"
labels: ["feature", "mvp-1", "priority-P1", "area-auth"]
milestone: "MVP 1"
---

## 📋 Requirement Reference
- **PRD Section**: 3. Persona, 7. Non-Fungsional
- **Requirement ID**: PER-001a, PER-001b, NFR-001e, NFR-001f, NFR-001h
- **MVP Phase**: MVP 1
- **Dependencies**: #001 (Database schema)

## 🎯 User Story
As an **Owner or Viewer**,
I want to log in with email and password,
So that I can access the application with my role's permissions.

## 📝 Description
Implement session-based authentication with Owner and Viewer roles. Owner has full access; Viewer has read-only access. Passwords are hashed with argon2id. Sessions use HttpOnly, Secure, SameSite=Lax cookies.

## ✅ Acceptance Criteria

### AC1: Owner Login Success
```gherkin
Given a User with email "owner@example.com" and role OWNER exists
And the password is correct
When I POST to /api/auth/login with {"email": "owner@example.com", "password": "correct"}
Then response is 200 with {"user": {"email": "owner@example.com", "role": "OWNER"}}
And a session cookie is set with HttpOnly, Secure, SameSite=Lax flags
```

### AC2: Viewer Login Success
```gherkin
Given a User with email "viewer@example.com" and role VIEWER exists
When I log in with correct credentials
Then response is 200 with role "VIEWER"
And session cookie is set
```

### AC3: Invalid Credentials
```gherkin
Given a User exists
When I POST to /api/auth/login with wrong password
Then response is 401 with {"error": "Invalid email or password"}
And no session cookie is set
```

### AC4: Password Hashing
```gherkin
Given I create a user with password "mypassword"
When I check the database
Then User.passwordHash is NOT "mypassword"
And passwordHash verifies against argon2id or bcrypt
```

### AC5: Session Validation
```gherkin
Given I have a valid session cookie
When I GET /api/auth/me
Then response is 200 with current user info
```

### AC6: Logout
```gherkin
Given I am logged in
When I POST to /api/auth/logout
Then session is deleted from database
And session cookie is cleared
And subsequent requests to /api/auth/me return 401
```

### AC7: Viewer Cannot Mutate
```gherkin
Given I am logged in as VIEWER
When I POST to any mutation endpoint (e.g., /api/internal/tasks)
Then response is 403 with {"error": "Forbidden"}
```

### AC8: Unauthenticated Redirect
```gherkin
Given I am not logged in
When I visit /
Then I am redirected to /login
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(auth)/login/page.tsx` — Login page
- [ ] `src/app/api/auth/login/route.ts` — Login endpoint
- [ ] `src/app/api/auth/logout/route.ts` — Logout endpoint
- [ ] `src/app/api/auth/me/route.ts` — Current user endpoint
- [ ] `src/lib/auth.ts` — Session management utilities
- [ ] `src/lib/rbac.ts` — Role-based access control

### Files to Modify
- [ ] `src/middleware.ts` — Auth middleware for route protection

### Data Model (from schema.prisma)
- **User**: email, name, passwordHash, role (OWNER | VIEWER)
- **Session**: userId, tokenHash, expiresAt

### API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Authenticate and create session |
| POST | `/api/auth/logout` | Destroy session |
| GET | `/api/auth/me` | Get current user |

## 🚫 Out of Scope
- Password reset flow
- OAuth/social login
- Remember me / persistent sessions beyond default expiry
- Multi-device session management

## 🧪 Test Plan
- [ ] Unit tests for password hashing/verification
- [ ] Unit tests for session token generation
- [ ] Integration tests for login/logout endpoints
- [ ] Integration tests for RBAC enforcement
- [ ] E2E test for login flow

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-1`, `priority-P1`, `area-auth`
