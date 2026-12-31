import type {
  ConfidenceLevel,
  DocumentItem,
  MockTestScore,
  Program,
  TaskItem,
  TierType,
  WindowTag,
} from './types';

export const WIB_TIMEZONE = 'Asia/Jakarta';

export function formatDateWIB(dateStr: string): string {
  if (!dateStr) return '—';
  const normalized = dateStr.length === 10 ? `${dateStr}T00:00:00+07:00` : dateStr;
  const parsed = new Date(normalized);
  if (Number.isNaN(parsed.getTime())) return dateStr;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: WIB_TIMEZONE,
  }).format(parsed);
}

export function formatDateTimeWIB(isoStr: string): string {
  if (!isoStr) return '—';
  const parsed = new Date(isoStr);
  if (Number.isNaN(parsed.getTime())) return isoStr;
  const formatted = new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
    timeZone: WIB_TIMEZONE,
  }).format(parsed);
  return `${formatted} WIB`;
}

export function daysUntilDate(targetDateStr: string, referenceDate: Date = new Date()): number {
  const target = new Date(`${targetDateStr.slice(0, 10)}T23:59:59+07:00`);
  const diffMs = target.getTime() - referenceDate.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export function formatIdr(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    maximumFractionDigits: 0,
  }).format(amount);
}

export function sanitizeExternalUrl(url: string): string | null {
  if (!url || typeof url !== 'string') return null;
  try {
    const parsed = new URL(url.trim());
    if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
      return parsed.toString();
    }
    return null;
  } catch {
    return null;
  }
}

export interface ProgramFilterOptions {
  search?: string;
  country?: string;
  field?: string;
  degree?: string;
  windowTag?: WindowTag | 'ALL';
  tier?: TierType | 'ALL';
  showDeprioritized?: boolean;
}

export function filterPrograms(programs: Program[], filters: ProgramFilterOptions): Program[] {
  const query = (filters.search ?? '').trim().toLowerCase();
  return programs.filter((p) => {
    if (!filters.showDeprioritized && p.windowTag === 'DEPRIORITIZED_EARLY_2027') {
      return false;
    }
    if (filters.country && filters.country !== 'ALL' && p.country !== filters.country) {
      return false;
    }
    if (filters.field && filters.field !== 'ALL' && p.field !== filters.field) {
      return false;
    }
    if (filters.degree && filters.degree !== 'ALL' && p.degree !== filters.degree) {
      return false;
    }
    if (filters.windowTag && filters.windowTag !== 'ALL' && p.windowTag !== filters.windowTag) {
      return false;
    }
    if (filters.tier && filters.tier !== 'ALL' && p.tier !== filters.tier) {
      return false;
    }
    if (query) {
      const hay = `${p.university} ${p.programName} ${p.country} ${p.field} ${p.externalKey} ${p.fundingType}`.toLowerCase();
      if (!hay.includes(query)) return false;
    }
    return true;
  });
}

export interface IeltsReadinessResult {
  hasScore: boolean;
  latestOverall: number | null;
  meetsOverall: boolean;
  meetsAllBands: boolean;
  isReady: boolean;
  weakBands: string[];
  latestBands: Record<string, number>;
}

export function evaluateIeltsReadiness(
  tests: MockTestScore[],
  targetOverall = 7.0,
  minBand = 6.5,
): IeltsReadinessResult {
  const ieltsTests = tests
    .filter((t) => t.moduleId === 'prep-ielts')
    .sort((a, b) => a.date.localeCompare(b.date));

  if (ieltsTests.length === 0) {
    return {
      hasScore: false,
      latestOverall: null,
      meetsOverall: false,
      meetsAllBands: false,
      isReady: false,
      weakBands: ['Listening', 'Reading', 'Writing', 'Speaking'],
      latestBands: { Listening: 0, Reading: 0, Writing: 0, Speaking: 0 },
    };
  }

  const latest = ieltsTests[ieltsTests.length - 1];
  const bands = latest.sections;
  const weakBands = Object.entries(bands)
    .filter(([, score]) => score < minBand)
    .map(([band]) => band);

  const meetsOverall = latest.overall >= targetOverall;
  const meetsAllBands = weakBands.length === 0;

  return {
    hasScore: true,
    latestOverall: latest.overall,
    meetsOverall,
    meetsAllBands,
    isReady: meetsOverall && meetsAllBands,
    weakBands,
    latestBands: bands,
  };
}

export interface FieldDiffRow {
  field: string;
  beforeValue: string;
  afterValue: string;
  changed: boolean;
}

export function computeRecordDiff(
  beforeData: Record<string, unknown>,
  proposedData: Record<string, unknown>,
): FieldDiffRow[] {
  const keys = Array.from(new Set([...Object.keys(beforeData), ...Object.keys(proposedData)]));
  return keys.map((field) => {
    const rawBefore = beforeData[field];
    const rawAfter = proposedData[field];
    const beforeValue = rawBefore === undefined || rawBefore === null ? '—' : String(rawBefore);
    const afterValue = rawAfter === undefined || rawAfter === null ? '—' : String(rawAfter);
    return {
      field,
      beforeValue,
      afterValue,
      changed: beforeValue !== afterValue,
    };
  });
}

export function computeTaskProgress(tasks: TaskItem[]): { done: number; total: number; percent: number } {
  const total = tasks.length;
  const done = tasks.filter((t) => t.column === 'Done').length;
  return { done, total, percent: total === 0 ? 0 : Math.round((done / total) * 100) };
}

export function computeDocumentProgress(docs: DocumentItem[]): { ready: number; total: number; percent: number } {
  const total = docs.length;
  const ready = docs.filter((d) => d.status === 'Draft Ready' || d.status === 'Submitted' || d.status === 'Verified').length;
  return { ready, total, percent: total === 0 ? 0 : Math.round((ready / total) * 100) };
}

export function confidenceLabel(c: ConfidenceLevel): string {
  switch (c) {
    case 'HIGH_OFFICIAL':
      return 'Resmi Terverifikasi';
    case 'ESTIMATED_PREVIOUS_CYCLE':
      return 'Estimasi Siklus Lalu';
    case 'SECONDARY_VERIFIED':
      return 'Sumber Sekunder';
    case 'NEEDS_VERIFICATION':
      return 'Perlu Verifikasi';
  }
}

export function windowTagLabel(tag: WindowTag): string {
  switch (tag) {
    case 'LATE_FALL_2027':
      return 'Late Fall 2027';
    case 'SPRING_2028':
      return 'Spring 2028';
    case 'FALL_2028':
      return 'Fall 2028';
    case 'DEPRIORITIZED_EARLY_2027':
      return 'Prioritas Rendah (Awal 2027)';
  }
}

export function toCsv(rows: Record<string, unknown>[]): string {
  if (rows.length === 0) return '';
  const headers = Object.keys(rows[0]);
  const escapeCell = (val: unknown) => {
    const str = val === null || val === undefined ? '' : typeof val === 'object' ? JSON.stringify(val) : String(val);
    if (/[",\n\r]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };
  const lines = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escapeCell(row[h])).join(',')),
  ];
  return lines.join('\n');
}
