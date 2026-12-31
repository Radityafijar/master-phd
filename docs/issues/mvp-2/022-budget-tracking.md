---
title: "Budget tracking page"
labels: ["feature", "mvp-2", "priority-P2", "area-ui"]
milestone: "MVP 2"
---

## 📋 Requirement Reference
- **PRD Section**: 4.8 Budget & Keluarga
- **Requirement ID**: FR-009a
- **MVP Phase**: MVP 2
- **Dependencies**: #002 (Auth)

## 🎯 User Story
As an **Owner**,
I want to track pre-departure budget,
So that I can plan finances for my study abroad journey.

## 📝 Description
Build budget tracking page with expense categories, amount tracking, and total calculation. Store budget items in database or JSON field.

## ✅ Acceptance Criteria

### AC1: Budget Page Access
```gherkin
Given I am logged in
When I navigate to /family (Budget & Family section)
Then I see budget tracking section
```

### AC2: Add Budget Item
```gherkin
Given I am on budget page
When I add item:
  {
    "category": "VISA",
    "description": "Student visa application fee",
    "amount": 150,
    "currency": "USD"
  }
Then item is saved
And appears in budget list
```

### AC3: Budget Categories
```gherkin
Given I add budget items
When I select category
Then these are available:
  - VISA (Visa & Immigration)
  - FLIGHT (Flights)
  - HOUSING_DEPOSIT (Housing Deposit)
  - INSURANCE (Insurance)
  - TEST_FEES (Test Fees - IELTS/GRE)
  - APPLICATION_FEES (Application Fees)
  - RELOCATION (Relocation)
  - OTHER
```

### AC4: Total Calculation
```gherkin
Given 5 budget items totaling $3,500 USD
When I view budget page
Then total displays: "Total: $3,500 USD"
```

### AC5: Category Subtotals
```gherkin
Given 2 VISA items ($150, $100) and 3 TEST_FEES items ($200, $200, $300)
When I view budget
Then subtotals show:
  - Visa & Immigration: $250
  - Test Fees: $700
```

### AC6: Edit/Delete Item
```gherkin
Given budget item exists
When I click edit
Then I can modify description, amount
When I click delete
Then item is removed
And total recalculates
```

### AC7: Viewer Read-Only
```gherkin
Given I am logged in as Viewer
When I view budget page
Then I can see budget items
But add/edit/delete buttons are hidden
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/app/(app)/family/page.tsx` — Budget & Family page
- [ ] `src/components/budget/BudgetTracker.tsx`
- [ ] `src/components/budget/BudgetItem.tsx`
- [ ] `src/lib/budget.ts`

### Data Storage Options
1. New `BudgetItem` model in schema
2. JSON field on User (simpler for single-user app)

### Recommended: JSON field approach for MVP
```prisma
model User {
  // ... existing fields
  budgetData Json?  // { items: [...], updatedAt: ... }
}
```

## 🚫 Out of Scope
- Currency conversion
- Budget forecasting
- Budget vs. scholarship comparison
- Receipt upload

## 📎 Open Questions
- [ ] **[OPEN QUESTION]** (OQ-001c): Budget maksimum untuk biaya pra-keberangkatan

## 🏷️ Labels
`feature`, `mvp-2`, `priority-P2`, `area-ui`
