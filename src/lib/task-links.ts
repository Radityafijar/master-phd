import { prisma } from "@/lib/db";

export async function missingTaskLinkMessage(links: {
  milestoneId?: string | null;
  applicationId?: string | null;
  prepModuleId?: string | null;
  deadlineId?: string | null;
}): Promise<string | null> {
  if (links.milestoneId) {
    const row = await prisma.milestone.findUnique({
      where: { id: links.milestoneId },
      select: { id: true },
    });
    if (!row) return "Milestone not found";
  }
  if (links.applicationId) {
    const row = await prisma.application.findUnique({
      where: { id: links.applicationId },
      select: { id: true },
    });
    if (!row) return "Application not found";
  }
  if (links.prepModuleId) {
    const row = await prisma.prepModule.findUnique({
      where: { id: links.prepModuleId },
      select: { id: true },
    });
    if (!row) return "Prep module not found";
  }
  if (links.deadlineId) {
    const row = await prisma.deadline.findUnique({
      where: { id: links.deadlineId },
      select: { id: true },
    });
    if (!row) return "Deadline not found";
  }
  return null;
}
