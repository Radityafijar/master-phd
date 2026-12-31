# Acceptance Criteria Quality Checklist

Use this checklist to validate acceptance criteria before submitting an issue.

## Format Check

- [ ] Uses Given/When/Then format consistently
- [ ] Each AC tests exactly ONE behavior (atomic)
- [ ] AC number and brief description in heading (e.g., "AC1: Happy Path — User login")

## Testability Check

| Criterion | ❌ Bad | ✅ Good |
|-----------|--------|---------|
| Specific values | "shows an error" | "returns 400 with `{\"error\": \"Email is required\"}`" |
| Measurable | "loads quickly" | "loads in < 2 seconds for 100 items" |
| Observable | "data is saved" | "redirects to /dashboard and shows success toast" |
| Deterministic | "works correctly" | "displays 3 items matching filter criteria" |

## Coverage Check

Every story should have ACs covering:

- [ ] **Happy Path**: Main success scenario with valid inputs
- [ ] **Validation Errors**: Invalid input handling (at least 1-2 cases)
- [ ] **Authorization**: Who can/cannot perform action (if role-based)
- [ ] **Empty State**: Behavior when no data exists
- [ ] **Edge Cases**: Boundary conditions (if applicable)

## Anti-Hallucination Check

- [ ] All entity names exist in `prisma/schema.prisma`
- [ ] All field names exist in the referenced models
- [ ] All routes exist in `docs/tech-spec.md`
- [ ] All status codes match standard HTTP semantics
- [ ] Error messages are realistic (not invented)
- [ ] No invented business rules not in PRD

## Given Clause Quality

The Given clause should:
- [ ] Establish a clear, reproducible starting state
- [ ] Reference actual data model states (e.g., "Given a user with role OWNER")
- [ ] Be independently achievable (no hidden prerequisites)

## When Clause Quality

The When clause should:
- [ ] Describe a single, specific action
- [ ] Include specific inputs when relevant
- [ ] Use actual UI elements or API endpoints from spec

## Then Clause Quality

The Then clause should:
- [ ] Describe observable outcomes only
- [ ] Include specific values, not vague descriptions
- [ ] Be verifiable by automated or manual testing

## Example Transformation

### ❌ Before (Vague)
```gherkin
Given a user
When they filter programs
Then relevant programs are shown
```

### ✅ After (Specific)
```gherkin
Given I am logged in as Owner
And there are 10 programs: 3 with country="Australia", 7 with other countries
When I select country filter "Australia"
Then I see exactly 3 programs
And all displayed programs have country "Australia"
And the filter chip shows "Australia"
```

## Minimum Coverage per Issue Type

### Feature (New Functionality)
- Minimum 3 ACs: Happy path + Error + Empty/Edge

### Bug Fix
- Minimum 2 ACs: Repro case + Fixed behavior

### Chore (Refactoring)
- Minimum 1 AC: Behavior remains unchanged (regression test)

## Final Validation Questions

1. Can someone who hasn't read the PRD understand what "done" looks like?
2. Can an automated test be written directly from each AC?
3. Would two different engineers agree on whether the AC passes?
4. Are all technical terms defined or referenced?
