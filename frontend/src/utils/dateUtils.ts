import type { DisplayAssignmentStatus } from '../types';

/**
 * Format an ISO timestamp as "25 Dec 2026, 11:30 AM".
 */
export function formatDateTime(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

/**
 * Check if an assignment is overdue using exact date AND time.
 * Acknowledged assignments are never classified as overdue.
 */
export function isDeadlineOverdue(
  deadlineIso: string,
  isAcknowledged: boolean,
  referenceDate: Date = new Date()
): boolean {
  if (isAcknowledged) return false;
  const deadline = new Date(deadlineIso);
  if (Number.isNaN(deadline.getTime())) return false;
  return referenceDate.getTime() > deadline.getTime();
}

/**
 * Return display status: 'acknowledged' | 'overdue' | 'pending'.
 */
export function getAssignmentStatus(
  deadlineIso: string,
  isAcknowledged: boolean,
  referenceDate: Date = new Date()
): DisplayAssignmentStatus {
  if (isAcknowledged) return 'acknowledged';
  return isDeadlineOverdue(deadlineIso, isAcknowledged, referenceDate)
    ? 'overdue'
    : 'pending';
}

/**
 * Convert an ISO timestamp to the YYYY-MM-DDTHH:mm format expected by <input type="datetime-local">.
 */
export function toDateTimeLocalValue(isoString: string): string {
  const date = new Date(isoString);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate()
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/**
 * Return a default datetime-local value N days from now at 11:59 PM.
 */
export function getDefaultDeadlineLocal(daysFromNow: number = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  d.setHours(23, 59, 0, 0);
  return toDateTimeLocalValue(d.toISOString());
}
