import { describe, expect, it } from 'vitest';
import type { Assignment, Submission } from '../../types';
import {
  calculateAssignmentCompletion,
  calculateStudentProgress,
  getAssignmentsForAdmin,
  getAssignmentsForStudent,
} from '../assignmentUtils';
import { getDisplayStatus, isAssignmentOverdue, isWithinDueDate, matchesDueDateFilter } from '../dateUtils';

const sampleAssignments: Assignment[] = [
  {
    id: 'a1',
    title: 'React Hooks',
    description: 'Hooks lab',
    dueDate: '2026-12-25',
    driveLink: 'https://drive.google.com/1',
    createdBy: 'admin-1',
    assignedStudentIds: ['student-1', 'student-2'],
    createdAt: '2026-12-18T00:00:00Z',
    updatedAt: '2026-12-18T00:00:00Z',
  },
  {
    id: 'a2',
    title: 'API Integration',
    description: 'Fetch lab',
    dueDate: '2026-12-15',
    driveLink: 'https://drive.google.com/2',
    createdBy: 'admin-1',
    assignedStudentIds: ['student-1'],
    createdAt: '2026-12-10T00:00:00Z',
    updatedAt: '2026-12-10T00:00:00Z',
  },
  {
    id: 'a3',
    title: 'TS Generics',
    description: 'Types lab',
    dueDate: '2026-12-15',
    driveLink: 'https://drive.google.com/3',
    createdBy: 'admin-2',
    assignedStudentIds: ['student-2'],
    createdAt: '2026-12-10T00:00:00Z',
    updatedAt: '2026-12-10T00:00:00Z',
  },
];

describe('dateUtils overdue logic', () => {
  const refDate = new Date(2026, 11, 20); // Dec 20, 2026

  it('marks past-due unsubmitted assignments as overdue', () => {
    expect(isAssignmentOverdue('2026-12-19', 'not-submitted', refDate)).toBe(true);
    expect(getDisplayStatus('2026-12-19', 'not-submitted', refDate)).toBe('overdue');
  });

  it('never marks submitted assignments as overdue even when past due', () => {
    expect(isAssignmentOverdue('2026-12-15', 'submitted', refDate)).toBe(false);
    expect(getDisplayStatus('2026-12-15', 'submitted', refDate)).toBe('submitted');
  });

  it('treats due today or future unsubmitted assignments as pending', () => {
    expect(isAssignmentOverdue('2026-12-20', 'not-submitted', refDate)).toBe(false);
    expect(getDisplayStatus('2026-12-20', 'not-submitted', refDate)).toBe('pending');
    expect(getDisplayStatus('2026-12-25', 'not-submitted', refDate)).toBe('pending');
  });

  it('allows editing or unsubmitting only when due date is today or in the future', () => {
    expect(isWithinDueDate('2026-12-25', refDate)).toBe(true);
    expect(isWithinDueDate('2026-12-20', refDate)).toBe(true);
    expect(isWithinDueDate('2026-12-19', refDate)).toBe(false);
  });

  it('buckets assignments accurately by relative due-date filter', () => {
    expect(matchesDueDateFilter('2026-12-19', 'overdue', refDate)).toBe(true);
    expect(matchesDueDateFilter('2026-12-20', 'overdue', refDate)).toBe(false);
    expect(matchesDueDateFilter('2026-12-20', 'due-soon', refDate)).toBe(true);
    expect(matchesDueDateFilter('2026-12-27', 'due-soon', refDate)).toBe(true);
    expect(matchesDueDateFilter('2026-12-28', 'due-soon', refDate)).toBe(false);
    expect(matchesDueDateFilter('2026-12-28', 'later', refDate)).toBe(true);
    expect(matchesDueDateFilter('2026-12-10', 'all', refDate)).toBe(true);
  });
});

describe('assignment isolation', () => {
  it('filters assignments visible to a specific student', () => {
    const s1 = getAssignmentsForStudent(sampleAssignments, 'student-1');
    expect(s1.map((a) => a.id)).toEqual(['a1', 'a2']);

    const s2 = getAssignmentsForStudent(sampleAssignments, 'student-2');
    expect(s2.map((a) => a.id)).toEqual(['a1', 'a3']);
  });

  it('filters assignments created by a specific admin only', () => {
    const admin1 = getAssignmentsForAdmin(sampleAssignments, 'admin-1');
    expect(admin1.map((a) => a.id)).toEqual(['a1', 'a2']);

    const admin2 = getAssignmentsForAdmin(sampleAssignments, 'admin-2');
    expect(admin2.map((a) => a.id)).toEqual(['a3']);
  });
});

describe('progress calculations', () => {
  const refDate = new Date(2026, 11, 20);
  const submissions: Submission[] = [
    { assignmentId: 'a1', studentId: 'student-1', status: 'submitted', submittedAt: '2026-12-19T10:00:00Z' },
    { assignmentId: 'a1', studentId: 'student-2', status: 'not-submitted' },
    { assignmentId: 'a2', studentId: 'student-1', status: 'not-submitted' },
  ];

  it('calculates student progress counts and percentage accurately', () => {
    const s1Assignments = getAssignmentsForStudent(sampleAssignments, 'student-1');
    const summary = calculateStudentProgress(s1Assignments, submissions, 'student-1', refDate);
    expect(summary).toEqual({
      total: 2,
      submitted: 1,
      pending: 0,
      overdue: 1,
      percentage: 50,
    });
  });

  it('calculates admin assignment completion percentage accurately', () => {
    const completion = calculateAssignmentCompletion(sampleAssignments[0], submissions);
    expect(completion).toEqual({
      totalAssigned: 2,
      submittedCount: 1,
      percentage: 50,
    });
  });
});
