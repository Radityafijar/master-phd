import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import {
  PrismaClient,
  type AcceptingStudents,
  type Confidence,
  type OutreachStatus,
  type TipCategory,
  type WindowTag,
} from "@prisma/client";
import { hashPassword } from "../src/lib/password";

const prisma = new PrismaClient();

type SeedUniversity = {
  externalKey: string;
  name: string;
  country: string;
  region: string | null;
  city: string | null;
  officialUrl: string | null;
  confidence: Confidence;
};

type SeedProgram = {
  externalKey: string;
  universityKey: string;
  name: string;
  level: string;
  field: string;
  targetIntake?: string | null;
  windowTag: WindowTag;
  deadline?: string | null;
  deadlineBasis?: string | null;
  priority?: string | null;
  shortlistTier?: string;
  fundingPriority?: number | null;
  fundingCategory?: string | null;
  primaryNonLpdpFunding?: string | null;
  fundingScoreAdjustment?: number | null;
  englishReq?: string | null;
  greReq?: string | null;
  tuitionNote?: string | null;
  familySupport?: string | null;
  sourceUrl?: string | null;
  verifiedAt?: string | null;
  confidence: Confidence;
};

type SeedScholarship = {
  externalKey: string;
  name: string;
  provider?: string | null;
  targetCountries?: string | null;
  levels?: string | null;
  targetIntake?: string | null;
  windowTag: WindowTag;
  openDate?: string | null;
  deadline?: string | null;
  deadlineBasis?: string | null;
  fundingPriority?: number | null;
  fundingCategory?: string | null;
  tuitionCoverage?: string | null;
  livingStipend?: string | null;
  familyAllowance?: string | null;
  otherBenefits?: string | null;
  bondOrWorkRule?: string | null;
  sourceUrl?: string | null;
  confidence: Confidence;
};

type SeedDeadline = {
  externalKey: string;
  date: string;
  title: string;
  category?: string | null;
  relatedKey?: string | null;
  programKey?: string | null;
  scholarshipKey?: string | null;
  windowTag: WindowTag;
  fundingPriority?: number | null;
  dateBasis?: string | null;
  sourceUrl?: string | null;
  confidence: Confidence;
};

type SeedRequirement = {
  externalKey: string;
  programKey: string;
  requirement: string;
  mandatory: boolean;
  status: string;
  sourceUrl?: string | null;
};

type SeedFile = {
  universities: SeedUniversity[];
  programs: SeedProgram[];
  scholarships: SeedScholarship[];
  programScholarships: { programKey: string; scholarshipKey: string }[];
  deadlines: SeedDeadline[];
  requirements: SeedRequirement[];
  communities?: Array<{
    externalKey: string;
    name: string;
    kind?: string | null;
    url?: string | null;
    country?: string | null;
    notes?: string | null;
    confidence: Confidence;
  }>;
  labs?: Array<{
    externalKey: string;
    universityKey: string;
    name: string;
    department?: string | null;
    researchSummary?: string | null;
    websiteUrl?: string | null;
    confidence: Confidence;
  }>;
  researchAreas?: Array<{
    externalKey: string;
    name: string;
    description?: string | null;
    confidence: Confidence;
  }>;
  supervisors?: Array<{
    externalKey: string;
    universityKey?: string | null;
    labKey?: string | null;
    name: string;
    department?: string | null;
    email?: string | null;
    contactUrl?: string | null;
    acceptingStudents?: AcceptingStudents;
    rankingScore?: number | null;
    fitNote?: string | null;
    confidence: Confidence;
  }>;
  publications?: Array<{
    externalKey: string;
    supervisorKey: string;
    title: string;
    year?: number | null;
    venue?: string | null;
    url?: string | null;
    doi?: string | null;
    confidence: Confidence;
  }>;
  programSupervisors?: Array<{ programKey: string; supervisorKey: string }>;
  supervisorResearchAreas?: Array<{ supervisorKey: string; areaKey: string }>;
  labResearchAreas?: Array<{ labKey: string; areaKey: string }>;
  programResearchAreas?: Array<{ programKey: string; areaKey: string }>;
  researchIdeas?: Array<{
    externalKey: string;
    title: string;
    rationale: string;
    profileFit?: string | null;
    supervisorKey?: string | null;
    labKey?: string | null;
    confidence: Confidence;
  }>;
  outreachAttempts?: Array<{
    externalKey: string;
    supervisorKey: string;
    channel?: string | null;
    status: OutreachStatus;
    contactedAt: string;
    notes?: string | null;
    confidence: Confidence;
  }>;
  tips?: Array<{
    externalKey: string;
    title: string;
    summary: string;
    category: TipCategory;
    author?: string | null;
    language?: string | null;
    universityKey?: string | null;
    programKey?: string | null;
    scholarshipKey?: string | null;
    communityKey?: string | null;
    confidence: Confidence;
  }>;
  tasks?: Array<{
    externalKey?: string;
    title: string;
    description?: string | null;
    status: "BACKLOG" | "TODO" | "IN_PROGRESS" | "BLOCKED" | "REVIEW" | "DONE";
    priority: "P1" | "P2" | "P3" | "P4";
    dueDate?: string | null;
  }>;
  prepModules?: Array<{
    title: string;
    type: "IELTS" | "TOEFL" | "GRE" | "SOP" | "RESEARCH_PROPOSAL" | "LOR" | "SUPERVISOR_OUTREACH" | "LPDP" | "OTHER";
    description?: string | null;
    targetScore?: string | null;
    status?: string;
    checklist?: Array<{ title: string; done?: boolean }>;
    mockTests?: Array<{ takenAt: string; overall?: number | null }>;
  }>;
  budgetItems?: Array<{
    externalKey: string;
    name: string;
    category: string;
    estimatedIdr: number;
    actualIdr?: number;
    status?: string;
    targetDate?: string | null;
    notes?: string | null;
  }>;
};

function parseDate(value?: string | null): Date | null {
  return value ? new Date(`${value}T00:00:00.000Z`) : null;
}

async function upsertUsers() {
  const ownerEmail = process.env.OWNER_EMAIL;
  const ownerPassword = process.env.OWNER_INITIAL_PASSWORD;
  if (ownerEmail && ownerPassword) {
    const existingOwner = await prisma.user.findUnique({ where: { email: ownerEmail } });
    if (existingOwner) {
      await prisma.user.update({
        where: { email: ownerEmail },
        data: { name: "Owner", role: "OWNER" },
      });
    } else {
      await prisma.user.create({
        data: {
          email: ownerEmail,
          name: "Owner",
          role: "OWNER",
          passwordHash: await hashPassword(ownerPassword),
        },
      });
    }
  }

  const viewerEmail = process.env.VIEWER_EMAIL;
  const viewerPassword = process.env.VIEWER_INITIAL_PASSWORD;
  if (viewerEmail && viewerPassword) {
    const existingViewer = await prisma.user.findUnique({ where: { email: viewerEmail } });
    if (existingViewer) {
      await prisma.user.update({
        where: { email: viewerEmail },
        data: { name: "Viewer", role: "VIEWER" },
      });
    } else {
      await prisma.user.create({
        data: {
          email: viewerEmail,
          name: "Viewer",
          role: "VIEWER",
          passwordHash: await hashPassword(viewerPassword),
        },
      });
    }
  }
}

async function main() {
  const seedPath = resolve(process.cwd(), "seed/seed-data.json");
  const data = JSON.parse(readFileSync(seedPath, "utf8")) as SeedFile;

  await upsertUsers();

  for (const university of data.universities) {
    await prisma.university.upsert({
      where: { externalKey: university.externalKey },
      update: {
        name: university.name,
        country: university.country,
        region: university.region,
        city: university.city,
        officialUrl: university.officialUrl,
        confidence: university.confidence,
        reviewStatus: "APPROVED",
      },
      create: {
        externalKey: university.externalKey,
        name: university.name,
        country: university.country,
        region: university.region,
        city: university.city,
        officialUrl: university.officialUrl,
        confidence: university.confidence,
        reviewStatus: "APPROVED",
      },
    });
  }

  const universities = await prisma.university.findMany();
  const universityIdByKey = new Map(
    universities.map((item) => [item.externalKey, item.id]),
  );

  for (const program of data.programs) {
    const universityId = universityIdByKey.get(program.universityKey);
    if (!universityId) {
      throw new Error(`Unknown university ${program.universityKey}`);
    }

    const payload = {
      universityId,
      name: program.name,
      level: program.level,
      field: program.field,
      targetIntake: program.targetIntake ?? null,
      windowTag: program.windowTag,
      deadline: parseDate(program.deadline),
      deadlineBasis: program.deadlineBasis ?? null,
      priority: program.priority ?? null,
      shortlistTier: program.shortlistTier ?? "longlist",
      fundingPriority: program.fundingPriority ?? null,
      fundingCategory: program.fundingCategory ?? null,
      primaryNonLpdpFunding: program.primaryNonLpdpFunding ?? null,
      fundingScoreAdjustment: program.fundingScoreAdjustment ?? null,
      englishReq: program.englishReq ?? null,
      greReq: program.greReq ?? null,
      tuitionNote: program.tuitionNote ?? null,
      familySupport: program.familySupport ?? null,
      sourceUrl: program.sourceUrl ?? null,
      verifiedAt: parseDate(program.verifiedAt),
      confidence: program.confidence,
      reviewStatus: "APPROVED" as const,
    };

    await prisma.program.upsert({
      where: { externalKey: program.externalKey },
      update: payload,
      create: { externalKey: program.externalKey, ...payload },
    });
  }

  for (const scholarship of data.scholarships) {
    const payload = {
      name: scholarship.name,
      provider: scholarship.provider ?? null,
      targetCountries: scholarship.targetCountries ?? null,
      levels: scholarship.levels ?? null,
      targetIntake: scholarship.targetIntake ?? null,
      windowTag: scholarship.windowTag,
      openDate: parseDate(scholarship.openDate),
      deadline: parseDate(scholarship.deadline),
      deadlineBasis: scholarship.deadlineBasis ?? null,
      fundingPriority: scholarship.fundingPriority ?? null,
      fundingCategory: scholarship.fundingCategory ?? null,
      tuitionCoverage: scholarship.tuitionCoverage ?? null,
      livingStipend: scholarship.livingStipend ?? null,
      familyAllowance: scholarship.familyAllowance ?? null,
      otherBenefits: scholarship.otherBenefits ?? null,
      bondOrWorkRule: scholarship.bondOrWorkRule ?? null,
      sourceUrl: scholarship.sourceUrl ?? null,
      confidence: scholarship.confidence,
      reviewStatus: "APPROVED" as const,
    };

    await prisma.scholarship.upsert({
      where: { externalKey: scholarship.externalKey },
      update: payload,
      create: { externalKey: scholarship.externalKey, ...payload },
    });
  }

  const programs = await prisma.program.findMany();
  const scholarships = await prisma.scholarship.findMany();
  const programIdByKey = new Map(programs.map((item) => [item.externalKey, item.id]));
  const scholarshipIdByKey = new Map(
    scholarships.map((item) => [item.externalKey, item.id]),
  );

  for (const link of data.programScholarships) {
    const programId = programIdByKey.get(link.programKey);
    const scholarshipId = scholarshipIdByKey.get(link.scholarshipKey);
    if (!programId || !scholarshipId) {
      throw new Error(`Invalid program-scholarship link ${link.programKey}`);
    }

    await prisma.programScholarship.upsert({
      where: {
        programId_scholarshipId: { programId, scholarshipId },
      },
      update: {},
      create: { programId, scholarshipId },
    });
  }

  for (const deadline of data.deadlines) {
    const payload = {
      date: parseDate(deadline.date)!,
      title: deadline.title,
      category: deadline.category ?? null,
      relatedKey: deadline.relatedKey ?? null,
      programId: deadline.programKey
        ? (programIdByKey.get(deadline.programKey) ?? null)
        : null,
      scholarshipId: deadline.scholarshipKey
        ? (scholarshipIdByKey.get(deadline.scholarshipKey) ?? null)
        : null,
      windowTag: deadline.windowTag,
      fundingPriority: deadline.fundingPriority ?? null,
      dateBasis: deadline.dateBasis ?? null,
      sourceUrl: deadline.sourceUrl ?? null,
      confidence: deadline.confidence,
      reviewStatus: "APPROVED" as const,
    };

    await prisma.deadline.upsert({
      where: { externalKey: deadline.externalKey },
      update: payload,
      create: { externalKey: deadline.externalKey, ...payload },
    });
  }

  for (const requirement of data.requirements) {
    const programId = programIdByKey.get(requirement.programKey) ?? null;
    const payload = {
      programId,
      requirement: requirement.requirement,
      mandatory: requirement.mandatory,
      status: requirement.status,
      sourceUrl: requirement.sourceUrl ?? null,
      reviewStatus: "APPROVED" as const,
    };

    await prisma.requirement.upsert({
      where: { externalKey: requirement.externalKey },
      update: payload,
      create: { externalKey: requirement.externalKey, ...payload },
    });
  }

  for (const community of data.communities ?? []) {
    const payload = {
      name: community.name,
      kind: community.kind ?? null,
      url: community.url ?? null,
      country: community.country ?? null,
      notes: community.notes ?? null,
      confidence: community.confidence,
      reviewStatus: "APPROVED" as const,
    };
    await prisma.community.upsert({
      where: { externalKey: community.externalKey },
      update: payload,
      create: { externalKey: community.externalKey, ...payload },
    });
  }

  for (const lab of data.labs ?? []) {
    const universityId = universityIdByKey.get(lab.universityKey);
    if (!universityId) {
      throw new Error(`Unknown university ${lab.universityKey}`);
    }
    const payload = {
      universityId,
      name: lab.name,
      department: lab.department ?? null,
      researchSummary: lab.researchSummary ?? null,
      websiteUrl: lab.websiteUrl ?? null,
      confidence: lab.confidence,
      reviewStatus: "APPROVED" as const,
    };
    await prisma.lab.upsert({
      where: { externalKey: lab.externalKey },
      update: payload,
      create: { externalKey: lab.externalKey, ...payload },
    });
  }

  for (const area of data.researchAreas ?? []) {
    const payload = {
      name: area.name,
      description: area.description ?? null,
      confidence: area.confidence,
      reviewStatus: "APPROVED" as const,
    };
    await prisma.researchArea.upsert({
      where: { externalKey: area.externalKey },
      update: payload,
      create: { externalKey: area.externalKey, ...payload },
    });
  }

  const labs = await prisma.lab.findMany();
  const labIdByKey = new Map(labs.map((item) => [item.externalKey, item.id]));

  for (const supervisor of data.supervisors ?? []) {
    const payload = {
      name: supervisor.name,
      universityId: supervisor.universityKey
        ? (universityIdByKey.get(supervisor.universityKey) ?? null)
        : null,
      labId: supervisor.labKey ? (labIdByKey.get(supervisor.labKey) ?? null) : null,
      department: supervisor.department ?? null,
      email: supervisor.email ?? null,
      contactUrl: supervisor.contactUrl ?? null,
      acceptingStudents: supervisor.acceptingStudents ?? "UNKNOWN",
      rankingScore: supervisor.rankingScore ?? null,
      fitNote: supervisor.fitNote ?? null,
      confidence: supervisor.confidence,
      reviewStatus: "APPROVED" as const,
    };
    await prisma.supervisor.upsert({
      where: { externalKey: supervisor.externalKey },
      update: payload,
      create: { externalKey: supervisor.externalKey, ...payload },
    });
  }

  const supervisors = await prisma.supervisor.findMany();
  const supervisorIdByKey = new Map(
    supervisors
      .filter((item) => item.externalKey)
      .map((item) => [item.externalKey!, item.id]),
  );
  const areas = await prisma.researchArea.findMany();
  const areaIdByKey = new Map(areas.map((item) => [item.externalKey, item.id]));
  const communities = await prisma.community.findMany();
  const communityIdByKey = new Map(
    communities.map((item) => [item.externalKey, item.id]),
  );

  for (const publication of data.publications ?? []) {
    const supervisorId = supervisorIdByKey.get(publication.supervisorKey);
    if (!supervisorId) {
      throw new Error(`Unknown supervisor ${publication.supervisorKey}`);
    }
    const payload = {
      supervisorId,
      title: publication.title,
      year: publication.year ?? null,
      venue: publication.venue ?? null,
      url: publication.url ?? null,
      doi: publication.doi ?? null,
      confidence: publication.confidence,
      reviewStatus: "APPROVED" as const,
    };
    await prisma.publication.upsert({
      where: { externalKey: publication.externalKey },
      update: payload,
      create: { externalKey: publication.externalKey, ...payload },
    });
  }

  for (const link of data.programSupervisors ?? []) {
    const programId = programIdByKey.get(link.programKey);
    const supervisorId = supervisorIdByKey.get(link.supervisorKey);
    if (!programId || !supervisorId) {
      throw new Error(`Invalid program-supervisor link ${link.programKey}`);
    }
    await prisma.programSupervisor.upsert({
      where: { programId_supervisorId: { programId, supervisorId } },
      update: {},
      create: { programId, supervisorId },
    });
  }

  for (const link of data.supervisorResearchAreas ?? []) {
    const supervisorId = supervisorIdByKey.get(link.supervisorKey);
    const researchAreaId = areaIdByKey.get(link.areaKey);
    if (!supervisorId || !researchAreaId) {
      throw new Error(`Invalid supervisor-area link ${link.supervisorKey}`);
    }
    await prisma.supervisorResearchArea.upsert({
      where: {
        supervisorId_researchAreaId: { supervisorId, researchAreaId },
      },
      update: {},
      create: { supervisorId, researchAreaId },
    });
  }

  for (const link of data.labResearchAreas ?? []) {
    const labId = labIdByKey.get(link.labKey);
    const researchAreaId = areaIdByKey.get(link.areaKey);
    if (!labId || !researchAreaId) {
      throw new Error(`Invalid lab-area link ${link.labKey}`);
    }
    await prisma.labResearchArea.upsert({
      where: { labId_researchAreaId: { labId, researchAreaId } },
      update: {},
      create: { labId, researchAreaId },
    });
  }

  for (const link of data.programResearchAreas ?? []) {
    const programId = programIdByKey.get(link.programKey);
    const researchAreaId = areaIdByKey.get(link.areaKey);
    if (!programId || !researchAreaId) {
      throw new Error(`Invalid program-area link ${link.programKey}`);
    }
    await prisma.programResearchArea.upsert({
      where: { programId_researchAreaId: { programId, researchAreaId } },
      update: {},
      create: { programId, researchAreaId },
    });
  }

  for (const idea of data.researchIdeas ?? []) {
    const payload = {
      title: idea.title,
      rationale: idea.rationale,
      profileFit: idea.profileFit ?? null,
      supervisorId: idea.supervisorKey
        ? (supervisorIdByKey.get(idea.supervisorKey) ?? null)
        : null,
      labId: idea.labKey ? (labIdByKey.get(idea.labKey) ?? null) : null,
      confidence: idea.confidence,
      reviewStatus: "APPROVED" as const,
    };
    await prisma.researchIdea.upsert({
      where: { externalKey: idea.externalKey },
      update: payload,
      create: { externalKey: idea.externalKey, ...payload },
    });
  }

  for (const attempt of data.outreachAttempts ?? []) {
    const supervisorId = supervisorIdByKey.get(attempt.supervisorKey);
    if (!supervisorId) {
      throw new Error(`Unknown supervisor ${attempt.supervisorKey}`);
    }
    const payload = {
      supervisorId,
      channel: attempt.channel ?? null,
      status: attempt.status,
      contactedAt: new Date(attempt.contactedAt),
      notes: attempt.notes ?? null,
      confidence: attempt.confidence,
      reviewStatus: "APPROVED" as const,
    };
    await prisma.outreachAttempt.upsert({
      where: { externalKey: attempt.externalKey },
      update: payload,
      create: { externalKey: attempt.externalKey, ...payload },
    });
  }

  for (const tip of data.tips ?? []) {
    const payload = {
      title: tip.title,
      summary: tip.summary,
      category: tip.category,
      author: tip.author ?? null,
      language: tip.language ?? null,
      universityId: tip.universityKey
        ? (universityIdByKey.get(tip.universityKey) ?? null)
        : null,
      programId: tip.programKey ? (programIdByKey.get(tip.programKey) ?? null) : null,
      scholarshipId: tip.scholarshipKey
        ? (scholarshipIdByKey.get(tip.scholarshipKey) ?? null)
        : null,
      communityId: tip.communityKey
        ? (communityIdByKey.get(tip.communityKey) ?? null)
        : null,
      confidence: tip.confidence,
      reviewStatus: "APPROVED" as const,
    };
    await prisma.tip.upsert({
      where: { externalKey: tip.externalKey },
      update: payload,
      create: { externalKey: tip.externalKey, ...payload },
    });
  }

  for (const task of data.tasks ?? []) {
    const existing = await prisma.task.findFirst({ where: { title: task.title } });
    const payload = {
      title: task.title,
      description: task.description ?? null,
      status: task.status,
      priority: task.priority,
      dueDate: parseDate(task.dueDate),
    };
    if (existing) {
      await prisma.task.update({ where: { id: existing.id }, data: payload });
    } else {
      await prisma.task.create({ data: payload });
    }
  }

  for (const prep of data.prepModules ?? []) {
    const existing = await prisma.prepModule.findFirst({ where: { title: prep.title } });
    const moduleRow = existing
      ? await prisma.prepModule.update({
          where: { id: existing.id },
          data: {
            type: prep.type,
            description: prep.description ?? null,
            targetScore: prep.targetScore ?? null,
            status: prep.status ?? "not_started",
          },
        })
      : await prisma.prepModule.create({
          data: {
            type: prep.type,
            title: prep.title,
            description: prep.description ?? null,
            targetScore: prep.targetScore ?? null,
            status: prep.status ?? "not_started",
          },
        });
    await prisma.checklistItem.deleteMany({ where: { prepModuleId: moduleRow.id } });
    for (const [index, item] of (prep.checklist ?? []).entries()) {
      await prisma.checklistItem.create({
        data: {
          prepModuleId: moduleRow.id,
          title: item.title,
          done: item.done ?? false,
          position: index,
        },
      });
    }
    await prisma.mockTest.deleteMany({ where: { prepModuleId: moduleRow.id } });
    for (const test of prep.mockTests ?? []) {
      await prisma.mockTest.create({
        data: {
          prepModuleId: moduleRow.id,
          testType: prep.type,
          takenAt: new Date(test.takenAt),
          overall: test.overall ?? null,
          source: "[SAMPLE]",
        },
      });
    }
  }

  for (const item of data.budgetItems ?? []) {
    const payload = {
      name: item.name,
      category: item.category,
      estimatedIdr: item.estimatedIdr,
      actualIdr: item.actualIdr ?? 0,
      status: item.status ?? "planned",
      targetDate: parseDate(item.targetDate),
      notes: item.notes ?? null,
    };
    await prisma.budgetItem.upsert({
      where: { externalKey: item.externalKey },
      update: payload,
      create: { externalKey: item.externalKey, ...payload },
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
