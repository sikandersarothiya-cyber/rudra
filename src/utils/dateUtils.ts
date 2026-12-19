const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function formatLocalDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getTodayString(): string {
  return formatLocalDate(new Date());
}

export function parseLocalDate(dateStr: string): Date | null {
  const match = DATE_PATTERN.exec(dateStr);
  if (!match) return null;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);

  if (year < 1900 || year > 2100 || month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const parsed = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed;
}

export function isValidPastOrTodayDate(dateStr: string): { valid: boolean; error?: string } {
  if (!dateStr || !dateStr.trim()) {
    return { valid: false, error: 'Please choose a date.' };
  }

  const parsed = parseLocalDate(dateStr.trim());
  if (!parsed) {
    return { valid: false, error: 'Enter a real calendar date (YYYY-MM-DD).' };
  }

  const today = parseLocalDate(getTodayString());
  if (today && parsed.getTime() > today.getTime()) {
    return { valid: false, error: 'Date cannot be in the future.' };
  }

  if (parsed.getFullYear() < 2020) {
    return { valid: false, error: 'Please enter a date from 2020 onwards.' };
  }

  return { valid: true };
}

export function getOffsetDateString(daysAgo: number, fromDate?: string): string {
  const base = fromDate ? parseLocalDate(fromDate) ?? new Date() : new Date();
  const target = new Date(base.getFullYear(), base.getMonth(), base.getDate() - daysAgo, 0, 0, 0, 0);
  return formatLocalDate(target);
}

export function diffDays(fromDateStr: string, toDateStr: string): number {
  const from = parseLocalDate(fromDateStr);
  const to = parseLocalDate(toDateStr);
  if (!from || !to) return 0;

  const utcFrom = Date.UTC(from.getFullYear(), from.getMonth(), from.getDate());
  const utcTo = Date.UTC(to.getFullYear(), to.getMonth(), to.getDate());
  return Math.round((utcTo - utcFrom) / 86400000);
}

export function getLastNDays(n: number, endDateStr?: string): string[] {
  const end = endDateStr ?? getTodayString();
  const dates: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    dates.push(getOffsetDateString(i, end));
  }
  return dates;
}

export function formatDisplayDate(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;

  const todayStr = getTodayString();
  const yesterdayStr = getOffsetDateString(1, todayStr);

  if (dateStr === todayStr) return 'Today';
  if (dateStr === yesterdayStr) return 'Yesterday';

  return parsed.toLocaleDateString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function formatFullDate(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;

  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function formatShortWeekday(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;

  return parsed.toLocaleDateString('en-US', { weekday: 'short' });
}

export function formatShortMonthDay(dateStr: string): string {
  const parsed = parseLocalDate(dateStr);
  if (!parsed) return dateStr;

  return parsed.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}
