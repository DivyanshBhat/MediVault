import type { MedicalRecord, Patient, RecordCategory } from '@/data/types';

export const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

export const SHORT_MONTH_NAMES = [
  'Jan',
  'Feb',
  'Mar',
  'Apr',
  'May',
  'Jun',
  'Jul',
  'Aug',
  'Sep',
  'Oct',
  'Nov',
  'Dec',
] as const;

export const RECORD_CATEGORY_LABELS: Record<RecordCategory, string> = {
  prescription: 'Prescription',
  lab_report: 'Lab report',
  scan: 'Scan',
  discharge_summary: 'Discharge summary',
  vaccination: 'Vaccination',
  other: 'Other',
};

export const RECORD_CATEGORY_OPTIONS: readonly { value: RecordCategory; label: string }[] = [
  { value: 'prescription', label: 'Prescription' },
  { value: 'lab_report', label: 'Lab report' },
  { value: 'scan', label: 'Scan' },
  { value: 'discharge_summary', label: 'Discharge summary' },
  { value: 'vaccination', label: 'Vaccination' },
  { value: 'other', label: 'Other' },
];

export const GENDER_OPTIONS = [
  { value: 'Female', label: 'Female' },
  { value: 'Male', label: 'Male' },
  { value: 'Another', label: 'Another' },
  { value: 'Prefer not to say', label: 'Prefer not to say' },
] as const;

export const BLOOD_GROUP_OPTIONS = [
  { value: 'A+', label: 'A+' },
  { value: 'A-', label: 'A-' },
  { value: 'B+', label: 'B+' },
  { value: 'B-', label: 'B-' },
  { value: 'AB+', label: 'AB+' },
  { value: 'AB-', label: 'AB-' },
  { value: 'O+', label: 'O+' },
  { value: 'O-', label: 'O-' },
  { value: 'Not known', label: 'Not known' },
] as const;

export type DateParts = {
  year: number;
  month: number; // 1..12
  day: number; // 1..31
};

/**
 * Parse a YYYY-MM-DD date string strictly from its parts.
 * Avoids `new Date('YYYY-MM-DD')` UTC shifting bugs across time zones.
 */
export function parseDateOnly(value: string): DateParts | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const maxDay = daysInMonth(year, month);
  if (day > maxDay) return null;
  return { year, month, day };
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

export function toDateOnlyString(parts: DateParts): string {
  const y = String(parts.year).padStart(4, '0');
  const m = String(parts.month).padStart(2, '0');
  const d = String(parts.day).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getTodayParts(): DateParts {
  const now = new Date();
  return {
    year: now.getFullYear(),
    month: now.getMonth() + 1,
    day: now.getDate(),
  };
}

export function compareDateOnly(a: string, b: string): number {
  if (a === b) return 0;
  return a < b ? -1 : 1;
}

export function isFutureDate(parts: DateParts): boolean {
  const today = getTodayParts();
  return compareDateOnly(toDateOnlyString(parts), toDateOnlyString(today)) > 0;
}

export function formatDate(value: string): string {
  const parts = parseDateOnly(value);
  if (!parts) return value;
  return `${parts.day} ${SHORT_MONTH_NAMES[parts.month - 1]} ${parts.year}`;
}

export function formatDateColumnParts(value: string): { day: string; shortMonth: string; year: string } {
  const parts = parseDateOnly(value);
  if (!parts) return { day: value, shortMonth: '', year: '' };
  return {
    day: String(parts.day),
    shortMonth: SHORT_MONTH_NAMES[parts.month - 1],
    year: String(parts.year),
  };
}

export function formatMonthHeading(value: string): string {
  const parts = parseDateOnly(value);
  if (!parts) return value;
  return `${MONTH_NAMES[parts.month - 1]} ${parts.year}`;
}

export function getMonthKey(value: string): string {
  const parts = parseDateOnly(value);
  if (!parts) return value;
  return `${parts.year}-${String(parts.month).padStart(2, '0')}`;
}

export function calculateAge(dateOfBirth: string): number | null {
  const dob = parseDateOnly(dateOfBirth);
  if (!dob) return null;
  const today = getTodayParts();
  let age = today.year - dob.year;
  if (today.month < dob.month || (today.month === dob.month && today.day < dob.day)) {
    age -= 1;
  }
  return age >= 0 ? age : null;
}

export function formatFileSize(bytes: number): string {
  if (bytes >= 1024 * 1024) {
    const mb = bytes / (1024 * 1024);
    return `${mb.toFixed(1)} MB`;
  }
  const kb = Math.max(1, Math.round(bytes / 1024));
  return `${kb} KB`;
}

export function mimeTypeToShortLabel(mimeType: string): string {
  switch (mimeType) {
    case 'application/pdf':
      return 'PDF';
    case 'image/jpeg':
      return 'JPG';
    case 'image/png':
      return 'PNG';
    case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
      return 'DOCX';
    default:
      return 'File';
  }
}

export function mimeTypeToIcon(mimeType: string): 'file-pdf' | 'file-image' | 'file' {
  if (mimeType === 'application/pdf') return 'file-pdf';
  if (mimeType === 'image/jpeg' || mimeType === 'image/png') return 'file-image';
  return 'file';
}

export function suggestTitleFromFileName(fileName: string): string {
  const withoutExt = fileName.replace(/\.[^.]+$/, '');
  const spaced = withoutExt.replace(/[-_]+/g, ' ').trim();
  if (!spaced) return '';
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export function getPatientTabLabels(patients: readonly Patient[]): Map<string, string> {
  const firstCounts = new Map<string, number>();
  for (const p of patients) {
    const first = p.fullName.trim().split(/\s+/)[0] ?? p.fullName;
    firstCounts.set(first.toLowerCase(), (firstCounts.get(first.toLowerCase()) ?? 0) + 1);
  }
  const labels = new Map<string, string>();
  for (const p of patients) {
    const first = p.fullName.trim().split(/\s+/)[0] ?? p.fullName;
    const count = firstCounts.get(first.toLowerCase()) ?? 1;
    labels.set(p.id, count > 1 ? p.fullName : first);
  }
  return labels;
}

export function getFirstName(fullName: string): string {
  return fullName.trim().split(/\s+/)[0] ?? fullName;
}

export type RecordMonthGroup = {
  key: string;
  heading: string;
  records: MedicalRecord[];
};

export function groupRecordsByMonth(
  records: readonly MedicalRecord[],
  order: 'newest' | 'oldest'
): RecordMonthGroup[] {
  const sorted = [...records].sort((a, b) => {
    const cmp = compareDateOnly(a.recordDate, b.recordDate);
    if (cmp !== 0) return order === 'newest' ? -cmp : cmp;
    return order === 'newest'
      ? compareDateOnly(b.addedAt, a.addedAt)
      : compareDateOnly(a.addedAt, b.addedAt);
  });

  const groups: RecordMonthGroup[] = [];
  for (const record of sorted) {
    const key = getMonthKey(record.recordDate);
    const last = groups[groups.length - 1];
    if (last && last.key === key) {
      last.records.push(record);
    } else {
      groups.push({
        key,
        heading: formatMonthHeading(record.recordDate),
        records: [record],
      });
    }
  }
  return groups;
}

export function getPatientRecordStats(
  patientId: string,
  records: readonly MedicalRecord[]
): { count: number; latestDate: string | null } {
  let count = 0;
  let latestDate: string | null = null;
  for (const r of records) {
    if (r.patientId !== patientId) continue;
    count += 1;
    if (!latestDate || compareDateOnly(r.recordDate, latestDate) > 0) {
      latestDate = r.recordDate;
    }
  }
  return { count, latestDate };
}

export function pluralize(count: number, singular: string, plural: string): string {
  return `${count} ${count === 1 ? singular : plural}`;
}
