---
title: "[Research] Collect comprehensive program data"
labels: ["research", "priority-P1", "area-programs"]
milestone: "MVP 1"
---

## 📋 Research Reference
- **PRD Section**: 4.2 Riset Program & Beasiswa
- **Requirement ID**: FR-002, FR-003
- **MVP Phase**: MVP 1

## 🎯 Research Objective

Collect comprehensive, verified data for graduate programs matching the user's target criteria. This data will seed the initial database and serve as the foundation for application planning.

## 📝 Research Scope

### Target Programs
- **Degree Level**: Master's (MS) and PhD programs
- **Fields**: Computer Science, Artificial Intelligence, Machine Learning, NLP, Data Science
- **Regions**: UAE/Middle East, Australia, Europe (Germany, Sweden, Netherlands, Switzerland), UK (top-tier only)
- **Funding**: Programs with full funding opportunities prioritized

### Data Points to Collect per Program

| Field | Description | Required |
|-------|-------------|----------|
| `name` | Full program name | Yes |
| `university` | University name | Yes |
| `country` | Country | Yes |
| `level` | MS or PHD | Yes |
| `field` | Primary field | Yes |
| `duration` | Program length | Yes |
| `applicationDeadline` | Primary deadline | Yes |
| `intakeDates` | Start dates (e.g., Fall 2027) | Yes |
| `requirements` | Admission requirements | Yes |
| `fundingPriority` | Per PRD table (1-6) | Yes |
| `stipend` | Monthly/annual amount if funded | If available |
| `familySupport` | Dependent visa, housing, maternity | If available |
| `sourceUrl` | Official program page | Yes |
| `confidence` | HIGH_OFFICIAL / MEDIUM / ESTIMATED | Yes |

### Funding Priority Reference (from PRD)

| Priority | Category |
|----------|----------|
| 1 | KAUST, MBZUAI, QU, Khalifa full fellowships |
| 2 | Australia Awards, Swedish Institute, Erasmus Mundus |
| 3 | TU Delft van Effen, ETH/EPFL merit |
| 4 | Partial scholarships, DTU waiver |
| 5 | BPI (bank loan) |
| 6 | LPDP (fallback) |

## ✅ Deliverables

1. **JSON/CSV Data File**
   - All programs in structured format
   - Linked scholarship information
   - Deadline data with confidence levels

2. **Source Documentation**
   - URL to official source for each data point
   - Date verified
   - Notes on any estimated data

3. **Data Quality Report**
   - Count of verified vs estimated data
   - Known gaps requiring follow-up
   - Recommendations for priority verification

## 🔍 Research Guidelines

### Source Priority
1. Official university websites
2. Official scholarship body websites
3. University admissions offices (email verification)
4. Recent forum posts with citations (low confidence)

### Confidence Assignment
- **HIGH_OFFICIAL**: Data from official 2027/2028 cycle documents
- **MEDIUM_CONTACTED**: Confirmed via email or call
- **ESTIMATED_PREVIOUS_CYCLE**: Based on 2026/2027 data, not yet announced

### Quality Rules
- Do not invent or assume data
- Mark all estimated data clearly
- Include sourceUrl for every entry
- Note discrepancies between sources

## 📊 Target Metrics

- Minimum 30 programs researched
- Minimum 15 scholarships linked
- At least 60% HIGH_OFFICIAL confidence
- All deadline dates have confidence rating

## 🏷️ Labels
`research`, `priority-P1`, `area-programs`
