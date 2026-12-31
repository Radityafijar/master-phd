import type { Confidence, IngestEntity, Prisma, ReviewStatus } from "@prisma/client";

type Tx = Prisma.TransactionClient;
type Data = Record<string, unknown>;

function str(data: Data, key: string): string | undefined {
  const value = data[key];
  return typeof value === "string" ? value : undefined;
}

function num(data: Data, key: string): number | undefined {
  const value = data[key];
  return typeof value === "number" ? value : undefined;
}

function bool(data: Data, key: string): boolean | undefined {
  const value = data[key];
  return typeof value === "boolean" ? value : undefined;
}

function date(data: Data, key: string): Date | undefined {
  const value = data[key];
  if (typeof value !== "string" || !value) {
    return undefined;
  }
  const parsed = new Date(value.length === 10 ? `${value}T00:00:00.000Z` : value);
  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function keys(data: Data, key: string): string[] {
  const value = data[key];
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === "string") : [];
}

async function universityId(tx: Tx, key?: string | null) {
  if (!key) return null;
  const row = await tx.university.findUnique({ where: { externalKey: key } });
  return row?.id ?? null;
}

async function programId(tx: Tx, key?: string | null) {
  if (!key) return null;
  const row = await tx.program.findUnique({ where: { externalKey: key } });
  return row?.id ?? null;
}

async function scholarshipId(tx: Tx, key?: string | null) {
  if (!key) return null;
  const row = await tx.scholarship.findUnique({ where: { externalKey: key } });
  return row?.id ?? null;
}

async function labId(tx: Tx, key?: string | null) {
  if (!key) return null;
  const row = await tx.lab.findUnique({ where: { externalKey: key } });
  return row?.id ?? null;
}

async function supervisorId(tx: Tx, key?: string | null) {
  if (!key) return null;
  const row = await tx.supervisor.findUnique({ where: { externalKey: key } });
  return row?.id ?? null;
}

async function areaId(tx: Tx, key: string) {
  const row = await tx.researchArea.findUnique({ where: { externalKey: key } });
  return row?.id ?? null;
}

export async function applyReviewItem(
  tx: Tx,
  input: {
    entity: IngestEntity;
    externalKey: string;
    data: Data;
    sourceUrl: string;
    verifiedAt: Date;
    confidence: Confidence;
  },
) {
  const provenance = {
    sourceUrl: input.sourceUrl,
    verifiedAt: input.verifiedAt,
    confidence: input.confidence,
    reviewStatus: "APPROVED" as ReviewStatus,
  };
  const data = input.data;

  switch (input.entity) {
    case "UNIVERSITY": {
      const name = str(data, "name");
      const country = str(data, "country");
      if (!name || !country) {
        throw new Error("Cannot approve: missing required field 'name' or 'country'");
      }
      return tx.university.upsert({
        where: { externalKey: input.externalKey },
        update: {
          name,
          country,
          region: str(data, "region") ?? null,
          city: str(data, "city") ?? null,
          officialUrl: str(data, "officialUrl") ?? null,
          outreachRules: str(data, "outreachRules") ?? null,
          contactPolicyUrl: str(data, "contactPolicyUrl") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          name,
          country,
          region: str(data, "region") ?? null,
          city: str(data, "city") ?? null,
          officialUrl: str(data, "officialUrl") ?? null,
          outreachRules: str(data, "outreachRules") ?? null,
          contactPolicyUrl: str(data, "contactPolicyUrl") ?? null,
          ...provenance,
        },
      });
    }
    case "PROGRAM": {
      const name = str(data, "name");
      const uniId = await universityId(tx, str(data, "universityKey"));
      if (!name) {
        throw new Error("Cannot approve: missing required field 'name'");
      }
      const existing = await tx.program.findUnique({
        where: { externalKey: input.externalKey },
      });
      if (!existing && !uniId) {
        throw new Error("Cannot approve: missing required field 'universityKey'");
      }
      const payload = {
        name,
        level: str(data, "level") ?? existing?.level ?? "MS",
        field: str(data, "field") ?? existing?.field ?? "Computer Science",
        targetIntake: str(data, "targetIntake") ?? existing?.targetIntake ?? null,
        deadline: date(data, "deadline") ?? existing?.deadline ?? null,
        deadlineBasis: str(data, "deadlineBasis") ?? existing?.deadlineBasis ?? null,
        familySupport: str(data, "familySupport") ?? existing?.familySupport ?? null,
        stipend: str(data, "stipend") ?? existing?.stipend ?? null,
        notes: str(data, "notes") ?? existing?.notes ?? null,
        ...provenance,
      };
      if (existing) {
        return tx.program.update({
          where: { id: existing.id },
          data: payload,
        });
      }
      return tx.program.create({
        data: {
          externalKey: input.externalKey,
          universityId: uniId!,
          ...payload,
        },
      });
    }
    case "SCHOLARSHIP": {
      const name = str(data, "name");
      if (!name) {
        throw new Error("Cannot approve: missing required field 'name'");
      }
      return tx.scholarship.upsert({
        where: { externalKey: input.externalKey },
        update: {
          name,
          provider: str(data, "provider") ?? null,
          universityId: await universityId(tx, str(data, "universityKey")),
          tuitionCoverage: str(data, "tuitionCoverage") ?? null,
          livingStipend: str(data, "livingStipend") ?? null,
          familyAllowance: str(data, "familyAllowance") ?? null,
          deadline: date(data, "deadline") ?? null,
          fundingPriority: num(data, "fundingPriority") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          name,
          provider: str(data, "provider") ?? null,
          universityId: await universityId(tx, str(data, "universityKey")),
          tuitionCoverage: str(data, "tuitionCoverage") ?? null,
          livingStipend: str(data, "livingStipend") ?? null,
          familyAllowance: str(data, "familyAllowance") ?? null,
          deadline: date(data, "deadline") ?? null,
          fundingPriority: num(data, "fundingPriority") ?? null,
          ...provenance,
        },
      });
    }
    case "DEADLINE": {
      const title = str(data, "title");
      const when = date(data, "date");
      if (!title || !when) {
        throw new Error("Cannot approve: missing required field 'title' or 'date'");
      }
      const relatedKey = str(data, "relatedKey");
      return tx.deadline.upsert({
        where: { externalKey: input.externalKey },
        update: {
          title,
          date: when,
          category: str(data, "category") ?? null,
          relatedKey: relatedKey ?? null,
          programId: await programId(tx, relatedKey ?? str(data, "programKey")),
          scholarshipId: await scholarshipId(tx, str(data, "scholarshipKey")),
          universityId: await universityId(tx, str(data, "universityKey")),
          dateBasis: str(data, "dateBasis") ?? str(data, "deadlineBasis") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          title,
          date: when,
          category: str(data, "category") ?? null,
          relatedKey: relatedKey ?? null,
          programId: await programId(tx, relatedKey ?? str(data, "programKey")),
          scholarshipId: await scholarshipId(tx, str(data, "scholarshipKey")),
          universityId: await universityId(tx, str(data, "universityKey")),
          dateBasis: str(data, "dateBasis") ?? str(data, "deadlineBasis") ?? null,
          ...provenance,
        },
      });
    }
    case "REQUIREMENT": {
      const requirement = str(data, "requirement");
      if (!requirement) {
        throw new Error("Cannot approve: missing required field 'requirement'");
      }
      return tx.requirement.upsert({
        where: { externalKey: input.externalKey },
        update: {
          requirement,
          mandatory: bool(data, "mandatory") ?? true,
          programId: await programId(tx, str(data, "programKey")),
          notes: str(data, "notes") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          requirement,
          mandatory: bool(data, "mandatory") ?? true,
          programId: await programId(tx, str(data, "programKey")),
          notes: str(data, "notes") ?? null,
          ...provenance,
        },
      });
    }
    case "SOURCE": {
      const url = str(data, "url") ?? input.sourceUrl;
      return tx.source.upsert({
        where: { externalKey: input.externalKey },
        update: {
          url,
          title: str(data, "title") ?? null,
          publisher: str(data, "publisher") ?? null,
          isOfficial: bool(data, "isOfficial") ?? false,
        },
        create: {
          externalKey: input.externalKey,
          url,
          title: str(data, "title") ?? null,
          publisher: str(data, "publisher") ?? null,
          isOfficial: bool(data, "isOfficial") ?? false,
        },
      });
    }
    case "LAB": {
      const name = str(data, "name");
      const uniId = await universityId(tx, str(data, "universityKey"));
      if (!name || !uniId) {
        throw new Error("Cannot approve: missing required field 'name' or 'universityKey'");
      }
      const lab = await tx.lab.upsert({
        where: { externalKey: input.externalKey },
        update: {
          name,
          universityId: uniId,
          department: str(data, "department") ?? null,
          researchSummary: str(data, "researchSummary") ?? null,
          websiteUrl: str(data, "websiteUrl") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          name,
          universityId: uniId,
          department: str(data, "department") ?? null,
          researchSummary: str(data, "researchSummary") ?? null,
          websiteUrl: str(data, "websiteUrl") ?? null,
          ...provenance,
        },
      });
      for (const areaKey of keys(data, "researchAreaKeys")) {
        const id = await areaId(tx, areaKey);
        if (id) {
          await tx.labResearchArea.upsert({
            where: { labId_researchAreaId: { labId: lab.id, researchAreaId: id } },
            update: {},
            create: { labId: lab.id, researchAreaId: id },
          });
        }
      }
      return lab;
    }
    case "RESEARCH_AREA": {
      const name = str(data, "name");
      if (!name) {
        throw new Error("Cannot approve: missing required field 'name'");
      }
      return tx.researchArea.upsert({
        where: { externalKey: input.externalKey },
        update: {
          name,
          description: str(data, "description") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          name,
          description: str(data, "description") ?? null,
          ...provenance,
        },
      });
    }
    case "SUPERVISOR": {
      const name = str(data, "name");
      if (!name) {
        throw new Error("Cannot approve: missing required field 'name'");
      }
      const supervisor = await tx.supervisor.upsert({
        where: { externalKey: input.externalKey },
        update: {
          name,
          universityId: await universityId(tx, str(data, "universityKey")),
          labId: await labId(tx, str(data, "labKey")),
          department: str(data, "department") ?? null,
          email: str(data, "email") ?? null,
          contactUrl: str(data, "contactUrl") ?? null,
          profileUrl: str(data, "profileUrl") ?? null,
          fitNote: str(data, "fitNote") ?? null,
          rankingScore: num(data, "rankingScore") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          name,
          universityId: await universityId(tx, str(data, "universityKey")),
          labId: await labId(tx, str(data, "labKey")),
          department: str(data, "department") ?? null,
          email: str(data, "email") ?? null,
          contactUrl: str(data, "contactUrl") ?? null,
          profileUrl: str(data, "profileUrl") ?? null,
          fitNote: str(data, "fitNote") ?? null,
          rankingScore: num(data, "rankingScore") ?? null,
          ...provenance,
        },
      });
      for (const programKey of keys(data, "programKeys")) {
        const id = await programId(tx, programKey);
        if (id) {
          await tx.programSupervisor.upsert({
            where: {
              programId_supervisorId: { programId: id, supervisorId: supervisor.id },
            },
            update: {},
            create: { programId: id, supervisorId: supervisor.id },
          });
        }
      }
      for (const areaKey of keys(data, "researchAreaKeys")) {
        const id = await areaId(tx, areaKey);
        if (id) {
          await tx.supervisorResearchArea.upsert({
            where: {
              supervisorId_researchAreaId: {
                supervisorId: supervisor.id,
                researchAreaId: id,
              },
            },
            update: {},
            create: { supervisorId: supervisor.id, researchAreaId: id },
          });
        }
      }
      return supervisor;
    }
    case "PUBLICATION": {
      const title = str(data, "title");
      const supId = await supervisorId(tx, str(data, "supervisorKey"));
      if (!title || !supId) {
        throw new Error("Cannot approve: missing required field 'title' or 'supervisorKey'");
      }
      return tx.publication.upsert({
        where: { externalKey: input.externalKey },
        update: {
          title,
          supervisorId: supId,
          year: num(data, "year") ?? null,
          venue: str(data, "venue") ?? null,
          url: str(data, "url") ?? null,
          doi: str(data, "doi") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          title,
          supervisorId: supId,
          year: num(data, "year") ?? null,
          venue: str(data, "venue") ?? null,
          url: str(data, "url") ?? null,
          doi: str(data, "doi") ?? null,
          ...provenance,
        },
      });
    }
    case "RESEARCH_IDEA": {
      const title = str(data, "title");
      const rationale = str(data, "rationale");
      if (!title || !rationale) {
        throw new Error("Cannot approve: missing required field 'title' or 'rationale'");
      }
      return tx.researchIdea.upsert({
        where: { externalKey: input.externalKey },
        update: {
          title,
          rationale,
          profileFit: str(data, "profileFit") ?? null,
          supervisorId: await supervisorId(tx, str(data, "supervisorKey")),
          labId: await labId(tx, str(data, "labKey")),
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          title,
          rationale,
          profileFit: str(data, "profileFit") ?? null,
          supervisorId: await supervisorId(tx, str(data, "supervisorKey")),
          labId: await labId(tx, str(data, "labKey")),
          ...provenance,
        },
      });
    }
    case "OUTREACH_ATTEMPT": {
      const supId = await supervisorId(tx, str(data, "supervisorKey"));
      const contactedAt = date(data, "contactedAt") ?? new Date();
      if (!supId) {
        throw new Error("Cannot approve: missing required field 'supervisorKey'");
      }
      return tx.outreachAttempt.upsert({
        where: { externalKey: input.externalKey },
        update: {
          supervisorId: supId,
          channel: str(data, "channel") ?? null,
          notes: str(data, "notes") ?? null,
          contactedAt,
          replySummary: str(data, "replySummary") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          supervisorId: supId,
          channel: str(data, "channel") ?? null,
          notes: str(data, "notes") ?? null,
          contactedAt,
          replySummary: str(data, "replySummary") ?? null,
          ...provenance,
        },
      });
    }
    case "COMMUNITY": {
      const name = str(data, "name");
      if (!name) {
        throw new Error("Cannot approve: missing required field 'name'");
      }
      return tx.community.upsert({
        where: { externalKey: input.externalKey },
        update: {
          name,
          kind: str(data, "kind") ?? null,
          url: str(data, "url") ?? null,
          country: str(data, "country") ?? null,
          notes: str(data, "notes") ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          name,
          kind: str(data, "kind") ?? null,
          url: str(data, "url") ?? null,
          country: str(data, "country") ?? null,
          notes: str(data, "notes") ?? null,
          ...provenance,
        },
      });
    }
    case "TIP": {
      const title = str(data, "title");
      const summary = str(data, "summary");
      if (!title || !summary) {
        throw new Error("Cannot approve: missing required field 'title' or 'summary'");
      }
      const communityKey = str(data, "communityKey");
      const community = communityKey
        ? await tx.community.findUnique({ where: { externalKey: communityKey } })
        : null;
      return tx.tip.upsert({
        where: { externalKey: input.externalKey },
        update: {
          title,
          summary,
          author: str(data, "author") ?? null,
          language: str(data, "language") ?? null,
          universityId: await universityId(tx, str(data, "universityKey")),
          programId: await programId(tx, str(data, "programKey")),
          scholarshipId: await scholarshipId(tx, str(data, "scholarshipKey")),
          communityId: community?.id ?? null,
          ...provenance,
        },
        create: {
          externalKey: input.externalKey,
          title,
          summary,
          author: str(data, "author") ?? null,
          language: str(data, "language") ?? null,
          universityId: await universityId(tx, str(data, "universityKey")),
          programId: await programId(tx, str(data, "programKey")),
          scholarshipId: await scholarshipId(tx, str(data, "scholarshipKey")),
          communityId: community?.id ?? null,
          ...provenance,
        },
      });
    }
    default:
      throw new Error("Unsupported entity");
  }
}
