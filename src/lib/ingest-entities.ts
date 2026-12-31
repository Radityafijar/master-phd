import type { IngestEntity } from "@prisma/client";

export const INGEST_ENTITY_ALIASES: Record<string, IngestEntity> = {
  university: "UNIVERSITY",
  program: "PROGRAM",
  scholarship: "SCHOLARSHIP",
  deadline: "DEADLINE",
  requirement: "REQUIREMENT",
  source: "SOURCE",
  supervisor: "SUPERVISOR",
  lab: "LAB",
  publication: "PUBLICATION",
  research_area: "RESEARCH_AREA",
  researcharea: "RESEARCH_AREA",
  research_idea: "RESEARCH_IDEA",
  researchidea: "RESEARCH_IDEA",
  outreach_attempt: "OUTREACH_ATTEMPT",
  outreachattempt: "OUTREACH_ATTEMPT",
  community: "COMMUNITY",
  tip: "TIP",
  UNIVERSITY: "UNIVERSITY",
  PROGRAM: "PROGRAM",
  SCHOLARSHIP: "SCHOLARSHIP",
  DEADLINE: "DEADLINE",
  REQUIREMENT: "REQUIREMENT",
  SOURCE: "SOURCE",
  SUPERVISOR: "SUPERVISOR",
  LAB: "LAB",
  PUBLICATION: "PUBLICATION",
  RESEARCH_AREA: "RESEARCH_AREA",
  RESEARCH_IDEA: "RESEARCH_IDEA",
  OUTREACH_ATTEMPT: "OUTREACH_ATTEMPT",
  COMMUNITY: "COMMUNITY",
  TIP: "TIP",
};

export function parseIngestEntity(value: string): IngestEntity | null {
  return INGEST_ENTITY_ALIASES[value] ?? INGEST_ENTITY_ALIASES[value.toLowerCase()] ?? null;
}
