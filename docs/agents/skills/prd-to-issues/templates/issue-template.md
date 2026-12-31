# Issue Template: Feature/Story

Use this template for all feature issues derived from PRD requirements.

---

## 📋 Requirement Reference
- **PRD Section**: [Section name, e.g., "4.2 Riset Program & Beasiswa"]
- **Requirement ID**: [FR-xxx or NFR-xxx]
- **MVP Phase**: [MVP 1 | MVP 2 | MVP 3 | MVP 4 | Post-MVP]
- **Dependencies**: [#issue-number, #issue-number | None]

## 🎯 User Story
As a **[Owner | Viewer | Worker AI]**,
I want [specific goal from PRD],
So that [value/outcome].

## 📝 Description
[2-3 sentences describing what this feature does. Use terminology from the PRD. Reference specific PRD sections if helpful.]

## ✅ Acceptance Criteria

### AC1: Happy Path — [Brief description]
```gherkin
Given [precondition matching PRD/schema state]
When [user action with specific details]
Then [expected outcome with concrete values]
And [additional outcome if applicable]
```

### AC2: Validation/Error Path — [Brief description]
```gherkin
Given [invalid input or error condition]
When [user attempts action]
Then [specific error response, e.g., "returns 400 with {\"error\": \"message\"}"]
And [UI state if applicable]
```

### AC3: Authorization — [Brief description]
```gherkin
Given I am logged in as [Viewer | unauthenticated user]
When I attempt to [action requiring Owner role]
Then [rejection behavior: redirect, 403, hidden UI element]
```

### AC4: Empty/Edge State — [Brief description]
```gherkin
Given [empty data condition]
When [user views/interacts]
Then [empty state display with helpful message]
```

## 🔧 Technical Scope

### Files to Create
- [ ] `path/to/new-file.ts` — [Purpose]

### Files to Modify
- [ ] `path/to/existing-file.ts` — [What changes]

### Data Model
Reference from `prisma/schema.prisma`:
- **Primary Model**: `ModelName`
- **Key Fields**: `field1: Type`, `field2: Type`
- **Relations**: `RelatedModel` via `relationField`

### API Endpoints
| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/internal/resource` | Fetch resource(s) |
| POST | `/api/internal/resource` | Create resource |
| PATCH | `/api/internal/resource/:id` | Update resource |

### UI Components
- **Route**: `/page-path`
- **Page Component**: `src/app/(app)/page-path/page.tsx`
- **New Components**:
  - `ComponentName` — [Purpose]

## 🚫 Out of Scope
- [Feature X that might seem related but is separate]
- [Enhancement Y that's deferred to future phase]
- [Specific files/areas NOT to modify]

## 🧪 Test Plan

### Unit Tests
- [ ] [Specific function/logic to test]
- [ ] [Validation logic]

### Integration Tests
- [ ] [API endpoint behavior]
- [ ] [Database operations]

### E2E Tests (if user-facing)
- [ ] [User journey/flow to test]

## 📎 Open Questions
> Remove this section if no questions. Otherwise, these MUST be answered before implementation begins.

- [ ] **[OPEN QUESTION]**: [Question that needs PM/stakeholder input]
- [ ] **[OPEN QUESTION]**: [Another question]

## 🔗 Related Issues
- Blocked by: #issue-number
- Blocks: #issue-number
- Related to: #issue-number

## 🏷️ Suggested Labels
`mvp-X`, `priority-PX`, `feature`, `area-xxx`

---

## Checklist Before Submission

- [ ] PRD section and requirement ID are accurate
- [ ] All ACs reference concrete values, not subjective terms
- [ ] Schema fields mentioned exist in `prisma/schema.prisma`
- [ ] Routes mentioned exist in `docs/tech-spec.md`
- [ ] Out of scope is explicit
- [ ] No invented requirements — unknowns are marked as open questions
