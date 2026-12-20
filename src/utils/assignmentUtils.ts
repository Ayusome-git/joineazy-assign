import type {
  Assignment,
  Submission,
  SubmissionStatus,
} from '../types';
import { getDisplayStatus } from './dateUtils';

export function getAssignmentsForStudent(
  assignments: Assignment[],
  studentId: string
): Assignment[] {
  return assignments.filter((a) => a.assignedStudentIds.includes(studentId));
}

export function getAssignmentsForAdmin(
  assignments: Assignment[],
  adminId: string
): Assignment[] {
  return assignments.filter((a) => a.createdBy === adminId);
}

export function getStudentSubmission(
  submissions: Submission[],
  assignmentId: string,
  studentId: string
): Submission | undefined {
  return submissions.find(
    (s) => s.assignmentId === assignmentId && s.studentId === studentId
  );
}

export function getStudentSubmissionStatus(
  submissions: Submission[],
  assignmentId: string,
  studentId: string
): SubmissionStatus {
  return getStudentSubmission(submissions, assignmentId, studentId)?.status ?? 'not-submitted';
}

export interface StudentProgressSummary {
  total: number;
  submitted: number;
  pending: number;
  overdue: number;
  percentage: number;
}

export function calculateStudentProgress(
  studentAssignments: Assignment[],
  submissions: Submission[],
  studentId: string,
  referenceDate: Date = new Date()
): StudentProgressSummary {
  const total = studentAssignments.length;
  if (total === 0) {
    return { total: 0, submitted: 0, pending: 0, overdue: 0, percentage: 0 };
  }

  let submitted = 0;
  let pending = 0;
  let overdue = 0;

  for (const assignment of studentAssignments) {
    const rawStatus = getStudentSubmissionStatus(submissions, assignment.id, studentId);
    const displayStatus = getDisplayStatus(assignment.dueDate, rawStatus, referenceDate);
    if (displayStatus === 'submitted') submitted += 1;
    else if (displayStatus === 'overdue') overdue += 1;
    else pending += 1;
  }

  const percentage = Math.round((submitted / total) * 100);
  return { total, submitted, pending, overdue, percentage };
}

export interface AssignmentCompletionStats {
  totalAssigned: number;
  submittedCount: number;
  percentage: number;
}

export function calculateAssignmentCompletion(
  assignment: Assignment,
  submissions: Submission[]
): AssignmentCompletionStats {
  const totalAssigned = assignment.assignedStudentIds.length;
  if (totalAssigned === 0) {
    return { totalAssigned: 0, submittedCount: 0, percentage: 0 };
  }

  const assignedSet = new Set(assignment.assignedStudentIds);
  const submittedCount = submissions.filter(
    (s) =>
      s.assignmentId === assignment.id &&
      assignedSet.has(s.studentId) &&
      s.status === 'submitted'
  ).length;

  const percentage = Math.round((submittedCount / totalAssigned) * 100);
  return { totalAssigned, submittedCount, percentage };
}
