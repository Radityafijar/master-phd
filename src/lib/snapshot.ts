import type { IngestEntity, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";

function jsonSafe(value: unknown): Prisma.InputJsonValue {
  return JSON.parse(JSON.stringify(value)) as Prisma.InputJsonValue;
}

export async function snapshotEntity(
  entity: IngestEntity,
  externalKey: string,
): Promise<Prisma.InputJsonValue | null> {
  switch (entity) {
    case "UNIVERSITY": {
      const row = await prisma.university.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "PROGRAM": {
      const row = await prisma.program.findUnique({
        where: { externalKey },
        include: { university: true },
      });
      return row ? jsonSafe(row) : null;
    }
    case "SCHOLARSHIP": {
      const row = await prisma.scholarship.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "DEADLINE": {
      const row = await prisma.deadline.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "REQUIREMENT": {
      const row = await prisma.requirement.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "SOURCE": {
      const row = await prisma.source.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "SUPERVISOR": {
      const row = await prisma.supervisor.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "LAB": {
      const row = await prisma.lab.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "PUBLICATION": {
      const row = await prisma.publication.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "RESEARCH_AREA": {
      const row = await prisma.researchArea.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "RESEARCH_IDEA": {
      const row = await prisma.researchIdea.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "OUTREACH_ATTEMPT": {
      const row = await prisma.outreachAttempt.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "COMMUNITY": {
      const row = await prisma.community.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    case "TIP": {
      const row = await prisma.tip.findUnique({ where: { externalKey } });
      return row ? jsonSafe(row) : null;
    }
    default:
      return null;
  }
}
