const WIB_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

export type WeekRange = {
  start: Date;
  end: Date;
  monday: string;
  sunday: string;
  label: string;
};

function wibParts(date: Date) {
  const shifted = new Date(date.getTime() + WIB_OFFSET_MS);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth(),
    day: shifted.getUTCDate(),
    weekday: shifted.getUTCDay(),
  };
}

function ymd(year: number, month: number, day: number): string {
  const date = new Date(Date.UTC(year, month, day));
  return date.toISOString().slice(0, 10);
}

function formatDayLabel(isoDate: string): string {
  const date = new Date(`${isoDate}T00:00:00.000Z`);
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  }).format(date);
}

function weekLabel(monday: string, sunday: string): string {
  const start = formatDayLabel(monday);
  const end = formatDayLabel(sunday);
  const startMonth = start.replace(/ \d+$/, "");
  const endMonth = end.replace(/ \d+$/, "");
  const endDay = end.replace(/^[A-Za-z]+ /, "");
  return startMonth === endMonth ? `${start}-${endDay}` : `${start}-${end}`;
}

export function weekRangeFor(date: Date): WeekRange {
  const parts = wibParts(date);
  const mondayOffset = parts.weekday === 0 ? -6 : 1 - parts.weekday;
  const mondayUtc = Date.UTC(parts.year, parts.month, parts.day + mondayOffset);
  const mondayDate = new Date(mondayUtc);
  const sundayUtc = mondayUtc + 6 * DAY_MS;
  const sundayDate = new Date(sundayUtc);
  const monday = ymd(
    mondayDate.getUTCFullYear(),
    mondayDate.getUTCMonth(),
    mondayDate.getUTCDate(),
  );
  const sunday = ymd(
    sundayDate.getUTCFullYear(),
    sundayDate.getUTCMonth(),
    sundayDate.getUTCDate(),
  );

  return {
    start: new Date(mondayUtc - WIB_OFFSET_MS),
    end: new Date(sundayUtc + DAY_MS - WIB_OFFSET_MS),
    monday,
    sunday,
    label: weekLabel(monday, sunday),
  };
}

export function lastNWeeks(count: number, now = new Date()): WeekRange[] {
  const current = weekRangeFor(now);
  const weeks: WeekRange[] = [];
  for (let index = 0; index < count; index += 1) {
    const point = new Date(current.start.getTime() - index * 7 * DAY_MS + 12 * 60 * 60 * 1000);
    weeks.push(weekRangeFor(point));
  }
  return weeks;
}

export function hoursFromMinutes(minutes: number): number {
  return Math.round((minutes / 60) * 10) / 10;
}

export function formatHours(hours: number): string {
  return Number.isInteger(hours) ? `${hours}` : hours.toFixed(1);
}

export function sessionInWeek(startedAt: Date, week: WeekRange): boolean {
  return startedAt.getTime() >= week.start.getTime() && startedAt.getTime() < week.end.getTime();
}
