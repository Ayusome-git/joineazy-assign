export type Role = 'STUDENT' | 'PROFESSOR';

export type SubmissionType = 'INDIVIDUAL' | 'GROUP';

export type Theme = 'light' | 'dark';

export type DisplayAssignmentStatus = 'acknowledged' | 'pending' | 'overdue';

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  createdAt?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface CourseProfessor {
  id: string;
  name: string;
  email: string;
}

export interface CourseSummary {
  id: string;
  name: string;
  code: string;
  semester?: string | null;
  professor: CourseProfessor;
  studentCount?: number;
  assignmentCount: number;
  pendingCount?: number;
  groupCount?: number;
  createdAt: string;
}

export interface AssignmentProgress {
  submittedCount: number;
  totalCount: number;
  percentage: number;
  unit: 'students' | 'groups';
}

export interface ProfessorAssignment {
  id: string;
  title: string;
  description: string;
  deadline: string;
  oneDriveLink: string;
  submissionType: SubmissionType;
  courseId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  progress: AssignmentProgress;
}

export interface StudentAssignment {
  id: string;
  title: string;
  description: string;
  deadline: string;
  oneDriveLink: string;
  submissionType: SubmissionType;
  courseId: string;
  createdAt: string;
  updatedAt: string;
  isAcknowledged: boolean;
  acknowledgement: { acknowledgedAt: string } | null;
  groupAcknowledgement: {
    groupId: string;
    groupName: string;
    acknowledgedBy: { id: string; name: string };
    acknowledgedAt: string;
  } | null;
  myGroup: {
    id: string;
    name: string;
    isLeader: boolean;
  } | null;
}

export interface AssignmentFormValues {
  title: string;
  description: string;
  deadline: string;
  oneDriveLink: string;
  submissionType: SubmissionType;
}

export interface GroupMemberUser {
  id: string;
  name: string;
  email: string;
}

export interface CourseGroup {
  id: string;
  name: string;
  courseId: string;
  leader: GroupMemberUser;
  members: GroupMemberUser[];
  memberCount: number;
  isLeader?: boolean;
  createdAt: string;
}

export interface TrackingAssignmentHeader {
  id: string;
  title: string;
  description: string;
  deadline: string;
  oneDriveLink: string;
  submissionType: SubmissionType;
  course: {
    id: string;
    name: string;
    code: string;
  };
}

export interface IndividualTrackingResponse {
  assignment: TrackingAssignmentHeader;
  type: 'INDIVIDUAL';
  totalCount: number;
  submittedCount: number;
  percentage: number;
  students: Array<{
    id: string;
    name: string;
    email: string;
    status: 'SUBMITTED' | 'PENDING';
    acknowledgedAt: string | null;
  }>;
}

export interface GroupTrackingResponse {
  assignment: TrackingAssignmentHeader;
  type: 'GROUP';
  totalCount: number;
  submittedCount: number;
  percentage: number;
  groups: Array<{
    id: string;
    name: string;
    leader: GroupMemberUser;
    members: GroupMemberUser[];
    status: 'SUBMITTED' | 'PENDING';
    acknowledgedBy: GroupMemberUser | null;
    acknowledgedAt: string | null;
  }>;
}

export type AssignmentTrackingResponse =
  | IndividualTrackingResponse
  | GroupTrackingResponse;
