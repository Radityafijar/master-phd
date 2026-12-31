---
title: "[Research] Collect scholarship and funding data"
labels: ["research", "priority-P1", "area-programs"]
milestone: "MVP 1"
---

## 📋 Research Reference
- **PRD Section**: 4.2 Riset Program & Beasiswa
- **Requirement ID**: FR-003
- **MVP Phase**: MVP 1

## 🎯 Research Objective

Collect detailed data on scholarships and funding opportunities for the target programs. Focus on full-funding options and document application requirements.

## 📝 Research Scope

### Target Scholarships by Priority

**Priority 1 (Full funding, no bond)**
- KAUST Fellowship
- MBZUAI Fellowship
- QU Graduate Assistantship
- Khalifa University Scholarship

**Priority 2 (Government scholarships)**
- Australia Awards
- Swedish Institute Scholarships (SISGP)
- Erasmus Mundus Joint Masters

**Priority 3 (University merit)**
- TU Delft van Effen Excellence Scholarship
- ETH Excellence Scholarship
- EPFL Excellence Fellowships

**Priority 4 (Partial funding)**
- DTU Tuition Waiver
- Other partial scholarships

**Priority 5-6 (Loan/Bond options)**
- BPI Education Loan
- LPDP Scholarship

### Data Points per Scholarship

| Field | Description | Required |
|-------|-------------|----------|
| `name` | Scholarship name | Yes |
| `fundingPriority` | 1-6 per PRD | Yes |
| `coverage` | Tuition, stipend, insurance, etc. | Yes |
| `stipendAmount` | Monthly/annual amount | Yes |
| `benefits` | Additional benefits (housing, family, etc.) | Yes |
| `eligibility` | Requirements for applicants | Yes |
| `applicationDeadline` | Scholarship deadline | Yes |
| `bondRequirement` | Service bond or repayment terms | Yes |
| `linkedPrograms` | Which programs this applies to | Yes |
| `sourceUrl` | Official scholarship page | Yes |

## ✅ Deliverables

1. **Scholarship Data File**
   - JSON/CSV with all scholarship details
   - Program-scholarship linkages

2. **Comparison Matrix**
   - Side-by-side comparison of key factors:
     - Total value (tuition + stipend + benefits)
     - Bond/repayment requirements
     - Family support provisions
     - Application complexity

3. **Priority Recommendations**
   - Ranked list based on:
     - Financial benefit
     - Family considerations (wife and baby support)
     - Application feasibility

## 🔍 Research Guidelines

### Key Questions to Answer
1. Does scholarship cover full tuition?
2. What is the monthly stipend amount?
3. Is health insurance included? Family coverage?
4. Is there housing support?
5. Are there dependent visa provisions?
6. What are the bond/repayment terms?
7. What is the application deadline?
8. Can it be combined with other funding?

### Family Support Focus
Given the user's situation (wife and baby), prioritize:
- Dependent visa policies
- Family health insurance coverage
- Housing allowances
- Maternity/childcare provisions
- Remote work policies during study

## 📊 Target Metrics

- Research all 6 priority levels
- At least 15 unique scholarships
- Complete comparison matrix
- All deadlines verified

## 🏷️ Labels
`research`, `priority-P1`, `area-programs`
