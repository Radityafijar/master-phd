import type { OutreachStatus, Prisma } from "@prisma/client";
import { prisma } from "@/lib/db";
import { isContactedStatus } from "@/lib/outreach-workflow";

export const supervisorInclude = {
  university: true,
  lab: true,
} satisfies Prisma.SupervisorInclude;

export async function listSupervisorsDetailed(status?: string) {
  const supervisors = await prisma.supervisor.findMany({
    include: supervisorInclude,
    orderBy: [{ rankingScore: "desc" }, { name: "asc" }],
  });

  if (!status) {
    return supervisors;
  }
  if (status === "CONTACTED" || status === "Contacted") {
    return supervisors.filter((item) => isContactedStatus(item.outreachStatus));
  }
  return supervisors.filter((item) => item.outreachStatus === (status as OutreachStatus));
}

export async function getSupervisorById(id: string) {
  return prisma.supervisor.findUnique({
    where: { id },
    include: {
      ...supervisorInclude,
      programs: { include: { program: true } },
    },
  });
}

export async function listUniversityOptions() {
  return prisma.university.findMany({
    select: { id: true, name: true, country: true },
    orderBy: { name: "asc" },
  });
}
