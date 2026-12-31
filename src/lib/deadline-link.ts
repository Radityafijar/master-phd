export function dayBefore(date: Date | string): string {
  const value = typeof date === "string" ? new Date(date) : date;
  const previous = new Date(
    Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate() - 1),
  );
  return previous.toISOString().slice(0, 10);
}

export function deadlineBadgeLabel(
  title: string,
  date: Date | string,
  programName?: string | null,
): string {
  const value = typeof date === "string" ? new Date(date) : date;
  const shortDate = new Intl.DateTimeFormat("en-GB", {
    timeZone: "UTC",
    day: "numeric",
    month: "short",
  }).format(value);
  const source = programName?.split(" ")[0] || title;
  return `📅 ${source} (${shortDate})`;
}
