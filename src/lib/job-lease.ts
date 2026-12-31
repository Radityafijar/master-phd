import { prisma } from "@/lib/db";

export const DEFAULT_LEASE_MINUTES = 120;
export const MAX_LEASE_MINUTES = 120;

export async function releaseExpiredLeases() {
  await prisma.researchJob.updateMany({
    where: {
      status: "IN_PROGRESS",
      leaseUntil: { lt: new Date() },
    },
    data: {
      status: "QUEUED",
      workerId: null,
      claimedAt: null,
      leaseUntil: null,
    },
  });
}

export function leaseExpiry(minutes: number, from = new Date()): Date {
  return new Date(from.getTime() + minutes * 60 * 1000);
}
