export type UserRole = 'admin' | 'student';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
}

export interface Assignment {
  id: string;
  title: string;
  description: string;
  /** ISO date string in YYYY-MM-DD format */
  dueDate: string;
  driveLink: string;
  /** ID of the admin (professor) who created this assignment */
  createdBy: string;
  /** IDs of students assigned to this assignment */
  assignedStudentIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type SubmissionStatus = 'not-submitted' | 'submitted';

export type SubmissionMethod = 'drive' | 'direct';

export interface SubmissionDetails {
  note?: string;
  fileName?: string;
  url?: string;
  method?: SubmissionMethod;
}

export interface Submission {
  assignmentId: string;
  studentId: string;
  status: SubmissionStatus;
  submittedAt?: string;
  submissionMethod?: SubmissionMethod;
  submissionNote?: string;
  submissionFileName?: string;
  submissionUrl?: string;
}

export type DisplayAssignmentStatus = 'submitted' | 'pending' | 'overdue';

export type Theme = 'light' | 'dark';

export interface AppData {
  assignments: Assignment[];
  submissions: Submission[];
}

export type StudentFilterStatus = 'all' | 'submitted' | 'pending' | 'overdue';
export type StudentSortOption = 'due-asc' | 'due-desc' | 'title-asc';
export type DueDateFilter = 'all' | 'overdue' | 'due-soon' | 'later';

export type AdminFilterStatus = 'all' | 'completed' | 'in-progress';
export type AdminSortOption = 'due-asc' | 'due-desc' | 'title-asc' | 'completion-desc';

export interface AssignmentFormValues {
  title: string;
  description: string;
  dueDate: string;
  driveLink: string;
  audience: 'all' | 'selected';
  assignedStudentIds: string[];
}
