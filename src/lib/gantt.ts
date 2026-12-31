const DAY_MS = 24 * 60 * 60 * 1000;

export type GanttRange = {
  start: Date;
  end: Date;
  days: number;
};

export function utcDay(value: Date | string): Date {
  const date = typeof value === "string" ? new Date(value) : value;
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));
}

export function addUtcDays(date: Date, days: number): Date {
  return new Date(date.getTime() + days * DAY_MS);
}

export function addUtcMonths(date: Date, months: number): Date {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months, date.getUTCDate()));
}

export function diffUtcDays(from: Date, to: Date): number {
  return Math.round((utcDay(to).getTime() - utcDay(from).getTime()) / DAY_MS);
}

export function ganttRange(today: Date, months: number): GanttRange {
  const start = utcDay(today);
  const end = addUtcMonths(start, months);
  return { start, end, days: Math.max(1, diffUtcDays(start, end)) };
}

export function taskSpan(
  startDate: Date | string | null | undefined,
  dueDate: Date | string | null | undefined,
): { start: Date; end: Date } | null {
  if (!startDate && !dueDate) {
    return null;
  }
  const start = utcDay(startDate ?? dueDate!);
  const end = utcDay(dueDate ?? startDate!);
  return start.getTime() <= end.getTime() ? { start, end } : { start: end, end: start };
}

export function barMetrics(
  span: { start: Date; end: Date },
  range: GanttRange,
): { leftPct: number; widthPct: number } | null {
  const rangeEnd = range.end;
  if (span.end < range.start || span.start > rangeEnd) {
    return null;
  }
  const visibleStart = span.start < range.start ? range.start : span.start;
  const visibleEnd = span.end > rangeEnd ? rangeEnd : span.end;
  const leftDays = diffUtcDays(range.start, visibleStart);
  const widthDays = Math.max(1, diffUtcDays(visibleStart, visibleEnd) + 1);
  return {
    leftPct: (leftDays / range.days) * 100,
    widthPct: (widthDays / range.days) * 100,
  };
}

export function dayOffsetPct(date: Date, range: GanttRange): number {
  return (diffUtcDays(range.start, date) / range.days) * 100;
}
