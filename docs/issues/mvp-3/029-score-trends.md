---
title: "Score trend charts"
labels: ["feature", "mvp-3", "priority-P2", "area-prep", "area-ui"]
milestone: "MVP 3"
---

## 📋 Requirement Reference
- **PRD Section**: 4.6 Modul Persiapan Belajar
- **Requirement ID**: FR-007e
- **MVP Phase**: MVP 3
- **Dependencies**: #028 (Mock tests)

## 🎯 User Story
As an **Owner or Viewer**,
I want to see score trend charts,
So that I can visualize my progress toward target scores.

## 📝 Description
Build line charts showing mock test scores over time. Display overall score trend with target line. For tests with sections, show per-section trends.

## ✅ Acceptance Criteria

### AC1: Overall Score Trend Chart
```gherkin
Given 5 IELTS mock tests over 3 months
When I view IELTS module detail
Then line chart shows:
  - X-axis: Date
  - Y-axis: Score (0-9 for IELTS)
  - Line connecting test scores
  - Horizontal dashed line at target score (7.0)
```

### AC2: Per-Section Trends
```gherkin
Given I am viewing IELTS score trend
When I click "Show Sections"
Then chart shows 4 lines:
  - Listening (blue)
  - Reading (green)
  - Writing (orange)
  - Speaking (purple)
Each with its own trend
```

### AC3: Target Score Reference
```gherkin
Given target score is 7.0
When chart is displayed
Then horizontal dashed line at 7.0
And label "Target: 7.0" near the line
```

### AC4: GRE Score Trend
```gherkin
Given GRE mock tests exist
When I view GRE module
Then chart shows:
  - Verbal trend (130-170 scale)
  - Quant trend (130-170 scale)
  - AWA trend (0-6 scale, secondary Y-axis)
```

### AC5: Tooltip on Data Points
```gherkin
Given I hover over a data point
When tooltip appears
Then it shows: date, overall score, section breakdown
```

### AC6: Empty State
```gherkin
Given no mock tests recorded
When I view score trend section
Then message: "Record your first mock test to see trends"
And link to add mock test
```

### AC7: Dashboard Mini Chart
```gherkin
Given I view dashboard
When prep widget loads
Then mini sparkline shows last 5 test scores
And current vs target comparison
```

## 🔧 Technical Scope

### Files to Create
- [ ] `src/components/prep/ScoreTrendChart.tsx`
- [ ] `src/components/prep/SectionTrends.tsx`
- [ ] `src/components/prep/MiniScoreChart.tsx`

### Dependencies
- `recharts` or `chart.js` for charting

### Data Structure
```typescript
interface ChartData {
  date: string;
  overall: number;
  sections: Record<string, number>;
}
```

## 🚫 Out of Scope
- Score prediction/forecasting
- Comparison with other users
- Export chart as image

## 🧪 Test Plan
- [ ] Unit tests for chart data transformation
- [ ] E2E test for chart rendering
- [ ] E2E test for section toggle

## 📎 Open Questions
None

## 🏷️ Labels
`feature`, `mvp-3`, `priority-P2`, `area-prep`, `area-ui`
