import type { DisplayAssignmentStatus, DueDateFilter, SubmissionStatus } from '../types';

/**
 * Parse a YYYY-MM-DD date string into a local Date at midnight
 * to avoid UTC-to-local timezone day-shift bugs.
 */
export function parseLocalDate(dateStr: string): Date {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr.trim());
  if (match) {
    const year = Number(match[1]);
    const month = Number(match[2]) - 1;
    const day = Number(match[3]);
    return new Date(year, month, day);
  }
  const parsed = new Date(dateStr);
  return Number.isNaN(parsed.getTime()) ? new Date() : parsed;
}

/**
 * Return today's local date at midnight (00:00:00.000).
 */
export function getLocalToday(referenceDate: Date = new Date()): Date {
  return new Date(
    referenceDate.getFullYear(),
    referenceDate.getMonth(),
    referenceDate.getDate()
  );
}

/**
 * Format a YYYY-MM-DD date string as a readable date like "Dec 24, 2026".
 */
export function formatDueDate(dateStr: string): string {
  const date = parseLocalDate(dateStr);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format an ISO timestamp (e.g., submittedAt) as "Dec 19, 2026, 2:30 PM".
 */
export function formatTimestamp(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Determine whether an assignment is overdue.
 * Submitted assignments are never classified as overdue, even if their due date passed.
 */
export function isAssignmentOverdue(
  dueDateStr: string,
  status: SubmissionStatus,
  referenceDate: Date = new Date()
): boolean {
  if (status === 'submitted') return false;
  const due = parseLocalDate(dueDateStr);
  const today = getLocalToday(referenceDate);
  return due.getTime() < today.getTime();
}

/**
 * Return true if the assignment's due date is today or in the future.
 * Used to allow students to edit or unsubmit before the deadline passes.
 */
export function isWithinDueDate(
  dueDateStr: string,
  referenceDate: Date = new Date()
): boolean {
  const due = parseLocalDate(dueDateStr);
  const today = getLocalToday(referenceDate);
  return due.getTime() >= today.getTime();
}

/**
 * Filter an assignment by relative due date bucket ('all' | 'overdue' | 'due-soon' | 'later').
 * 'due-soon' covers today through the next 7 days (inclusive).
 */
export function matchesDueDateFilter(
  dueDateStr: string,
  dueDateFilter: DueDateFilter,
  referenceDate: Date = new Date()
): boolean {
  if (dueDateFilter === 'all') return true;
  const due = parseLocalDate(dueDateStr).getTime();
  const today = getLocalToday(referenceDate).getTime();
  const sevenDaysMs = 7 * 24 * 60 * 60 * 1000;

  if (dueDateFilter === 'overdue') return due < today;
  if (dueDateFilter === 'due-soon') return due >= today && due <= today + sevenDaysMs;
  return due > today + sevenDaysMs;
}

/**
 * Compute the display status ('submitted' | 'pending' | 'overdue') for a student's assignment.
 */
export function getDisplayStatus(
  dueDateStr: string,
  status: SubmissionStatus,
  referenceDate: Date = new Date()
): DisplayAssignmentStatus {
  if (status === 'submitted') return 'submitted';
  return isAssignmentOverdue(dueDateStr, status, referenceDate)
    ? 'overdue'
    : 'pending';
}

/**
 * Compare two YYYY-MM-DD strings chronologically for sorting.
 */
export function compareDueDates(a: string, b: string): number {
  return parseLocalDate(a).getTime() - parseLocalDate(b).getTime();
}

/**
 * Return a YYYY-MM-DD string offset by `days` from today.
 */
export function getOffsetDateString(days: number, referenceDate: Date = new Date()): string {
  const d = getLocalToday(referenceDate);
  d.setDate(d.getDate() + days);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
