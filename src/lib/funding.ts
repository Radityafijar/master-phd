export const FUNDING_ADJUSTMENT: Record<number, number> = {
  1: 2,
  2: 0,
  3: -4,
  4: -10,
  5: -20,
  6: -25,
};

export function fundingPriorityLabel(priority: number | null | undefined): string {
  if (priority == null) {
    return "Belum ditetapkan";
  }
  return `Prioritas ${priority}`;
}

export function fundingBadgeTone(
  priority: number | null | undefined,
): "green" | "yellow" | "gray" {
  if (priority == null) {
    return "gray";
  }
  if (priority <= 2) {
    return "green";
  }
  if (priority <= 4) {
    return "yellow";
  }
  return "gray";
}

export function isLpdpFallback(priority: number | null | undefined): boolean {
  return priority != null && priority >= 5;
}
