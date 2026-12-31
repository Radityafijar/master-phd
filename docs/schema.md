# Schema notes — research relations

This document summarizes the Prisma models used for research data. The source of truth is `prisma/schema.prisma`.

## Provenance

Every research-sourced entity stores `externalKey`, `sourceUrl`, `verifiedAt`, `confidence`, and `reviewStatus` so worker ingest can land in the review queue later.

Scholarship and Deadline keep nullable `universityId` / program links so awards such as Australia Awards are not forced onto one university.

## Supervisor-first graph

- `University` has many `Lab` and `Supervisor`, plus optional `outreachRules` / `contactPolicyUrl`.
- `Lab` belongs to one University, has many Supervisors, and many-to-many `ResearchArea`.
- `Supervisor` belongs to University, optionally to Lab, has many `Publication` rows, many-to-many Programs and ResearchAreas, `acceptingStudents`, `rankingScore`, contact URL/email, and outreach status.
- `Publication` stores title, year, venue, url, DOI.
- `ResearchIdea` is a proposed project linked optionally to Supervisor and/or Lab, with rationale and profile fit.
- `OutreachAttempt` records contact attempts, status, dates, and replies; optionally linked to an Application.

## Alumni tips

- `Community` stores groups such as KAUSTINA or PPI Qatar.
- `Tip` stores title, summary, category (`SOP`, `INTERVIEW`, `SUPERVISOR_CONTACT`, `FAMILY_LIFE`, `COST`, `TEST_PREP`, `OTHER`), source, author/community, language, and optional University / Program / Scholarship / Community links.

## Ingest

`IngestEntity` includes the original research entities plus `SUPERVISOR`, `LAB`, `PUBLICATION`, `RESEARCH_AREA`, `RESEARCH_IDEA`, `OUTREACH_ATTEMPT`, `COMMUNITY`, and `TIP`. Ingest endpoints remain MVP 4.

## Budget

`BudgetItem` stores pre-departure cost rows used by `/family`. Sample seed rows are marked `[SAMPLE]`.

## Seed samples

`seed/seed-data.json` includes a few `[SAMPLE]` rows for labs, supervisors, publications, ideas, outreach, communities, tips, tasks, prep modules, budget items, and program `familySupport`. They are schema fixtures, not verified research.
