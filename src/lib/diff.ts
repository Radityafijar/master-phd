export type FieldDiff = {
  field: string;
  current: unknown;
  proposed: unknown;
  changed: boolean;
};

function normalize(value: unknown): string {
  if (value === undefined) {
    return "";
  }
  if (value instanceof Date) {
    return value.toISOString();
  }
  if (typeof value === "object" && value !== null) {
    return JSON.stringify(value);
  }
  return String(value);
}

export function computeDiff(
  current: Record<string, unknown> | null,
  proposed: Record<string, unknown>,
): FieldDiff[] {
  const fields = new Set([
    ...Object.keys(current ?? {}),
    ...Object.keys(proposed),
  ]);
  return [...fields].sort().map((field) => {
    const currentValue = current?.[field];
    const proposedValue = proposed[field];
    return {
      field,
      current: currentValue ?? null,
      proposed: proposedValue ?? null,
      changed: normalize(currentValue) !== normalize(proposedValue),
    };
  });
}
