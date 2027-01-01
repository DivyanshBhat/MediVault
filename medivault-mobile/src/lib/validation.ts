import { UPLOAD_CONFIG, type SampleDocumentOption } from '@/config/upload';
import {
  daysInMonth,
  formatFileSize,
  isFutureDate,
  mimeTypeToShortLabel,
  toDateOnlyString,
} from '@/lib/format';

export type DateFieldValue = {
  day: string;
  month: string; // '1'..'12' or ''
  year: string;
};

export function validateEmail(raw: string): string | null {
  const value = raw.trim();
  if (!value) return 'Enter your email address.';
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(value)) return 'Enter an email address like name@example.com.';
  return null;
}

export function validatePassword(raw: string, minLength = 8): string | null {
  if (!raw) return 'Enter your password.';
  if (raw.length < minLength) return `Use at least ${minLength} characters.`;
  return null;
}

export function validateConfirmPassword(password: string, confirm: string): string | null {
  if (!confirm) return 'Confirm your password.';
  if (password !== confirm) return 'The passwords do not match.';
  return null;
}

export function validateFullName(raw: string, maxLength = 100): string | null {
  const value = raw.trim();
  if (!value) return 'Enter a full name.';
  if (value.length > maxLength) return `Keep the name under ${maxLength} characters.`;
  return null;
}

export function validateOptionalDateField(
  value: DateFieldValue
): { date: string | undefined; error: string | null } {
  const hasAny = Boolean(value.day.trim() || value.month.trim() || value.year.trim());
  if (!hasAny) return { date: undefined, error: null };
  const result = validateRequiredDateField(value);
  return { date: result.error ? undefined : result.date, error: result.error };
}

export function validateRequiredDateField(
  value: DateFieldValue
): { date: string; error: string | null } {
  const dayStr = value.day.trim();
  const monthStr = value.month.trim();
  const yearStr = value.year.trim();

  if (!dayStr || !monthStr || !yearStr) {
    return { date: '', error: 'Enter day, month and year.' };
  }
  if (!/^\d+$/.test(dayStr) || !/^\d+$/.test(yearStr) || !/^\d+$/.test(monthStr)) {
    return { date: '', error: 'Enter a valid calendar date.' };
  }

  const day = Number(dayStr);
  const month = Number(monthStr);
  const year = Number(yearStr);

  if (year < 1900 || year > 2100 || month < 1 || month > 12) {
    return { date: '', error: 'Enter a valid calendar date.' };
  }
  const maxDay = daysInMonth(year, month);
  if (day < 1 || day > maxDay) {
    return { date: '', error: 'Enter a valid calendar date.' };
  }

  const parts = { year, month, day };
  if (isFutureDate(parts)) {
    return { date: '', error: 'Choose a date that is not in the future.' };
  }

  return { date: toDateOnlyString(parts), error: null };
}

export function validateSampleDocument(doc: SampleDocumentOption | null): string | null {
  if (!doc) return 'Choose a document to upload.';
  const allowed: readonly string[] = UPLOAD_CONFIG.allowedMimeTypes;
  if (!allowed.includes(doc.mimeType)) {
    return `${mimeTypeToShortLabel(doc.mimeType)} files are not supported. Choose a ${UPLOAD_CONFIG.allowedExtensionsLabel} file.`;
  }
  if (doc.fileSizeBytes > UPLOAD_CONFIG.maxFileSizeBytes) {
    return `This file is ${formatFileSize(doc.fileSizeBytes)}. Choose one under ${UPLOAD_CONFIG.maxFileSizeLabel}.`;
  }
  return null;
}

export function validateRecordTitle(raw: string): string | null {
  const value = raw.trim();
  if (!value) return 'Enter a record title.';
  if (value.length > 200) return 'Keep the title under 200 characters.';
  return null;
}

export function validateNotes(raw: string, maxLength = 1000): string | null {
  if (raw.length > maxLength) return `Keep notes under ${maxLength} characters.`;
  return null;
}
