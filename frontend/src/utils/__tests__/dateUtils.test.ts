import { describe, expect, it } from 'vitest';
import {
  getAssignmentStatus,
  isDeadlineOverdue,
  toDateTimeLocalValue,
} from '../dateUtils';

describe('Round 2 dateUtils', () => {
  const now = new Date('2026-12-23T12:00:00.000Z');

  it('detects overdue assignments using exact date and time', () => {
    expect(isDeadlineOverdue('2026-12-23T11:59:00.000Z', false, now)).toBe(true);
    expect(isDeadlineOverdue('2026-12-23T12:01:00.000Z', false, now)).toBe(false);
  });

  it('never marks acknowledged assignments as overdue', () => {
    expect(isDeadlineOverdue('2026-12-20T09:00:00.000Z', true, now)).toBe(false);
    expect(getAssignmentStatus('2026-12-20T09:00:00.000Z', true, now)).toBe(
      'acknowledged'
    );
  });

  it('returns pending for future unacknowledged deadlines and overdue for past ones', () => {
    expect(getAssignmentStatus('2026-12-25T23:59:00.000Z', false, now)).toBe(
      'pending'
    );
    expect(getAssignmentStatus('2026-12-23T08:00:00.000Z', false, now)).toBe(
      'overdue'
    );
  });

  it('formats ISO timestamps for datetime-local inputs', () => {
    const sample = new Date(2026, 11, 25, 11, 30, 0).toISOString();
    expect(toDateTimeLocalValue(sample)).toBe('2026-12-25T11:30');
  });
});
