import type { AppData, Assignment, Submission, User } from '../types';
import { getOffsetDateString } from '../utils/dateUtils';

export const SEEDED_USERS: User[] = [
  {
    id: 'admin-1',
    name: 'Professor A',
    email: 'prof.a@joineazy.edu',
    role: 'admin',
  },
  {
    id: 'admin-2',
    name: 'Professor B',
    email: 'prof.b@joineazy.edu',
    role: 'admin',
  },
  {
    id: 'student-1',
    name: 'Aarav Sharma',
    email: 'aarav.sharma@joineazy.edu',
    role: 'student',
  },
  {
    id: 'student-2',
    name: 'Ananya Singh',
    email: 'ananya.singh@joineazy.edu',
    role: 'student',
  },
  {
    id: 'student-3',
    name: 'Rohan Verma',
    email: 'rohan.verma@joineazy.edu',
    role: 'student',
  },
  {
    id: 'student-4',
    name: 'Priya Das',
    email: 'priya.das@joineazy.edu',
    role: 'student',
  },
  {
    id: 'student-5',
    name: 'Neha Gupta',
    email: 'neha.gupta@joineazy.edu',
    role: 'student',
  },
];

export const ADMIN_USERS = SEEDED_USERS.filter((u) => u.role === 'admin');
export const STUDENT_USERS = SEEDED_USERS.filter((u) => u.role === 'student');
export const ALL_STUDENT_IDS = STUDENT_USERS.map((u) => u.id);

export function createInitialSeedData(): AppData {
  const nowIso = new Date().toISOString();
  const twoDaysAgoIso = new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString();
  const oneDayAgoIso = new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString();

  const assignments: Assignment[] = [
    {
      id: 'assign-1',
      title: 'React Component Architecture & Hooks',
      description:
        'Build a reusable modal and filterable list using custom React hooks and TypeScript interfaces. Upload your repository link and walkthrough PDF to the shared Drive folder.',
      dueDate: getOffsetDateString(4),
      driveLink: 'https://drive.google.com/drive/folders/joineazy-react-hooks',
      createdBy: 'admin-1',
      assignedStudentIds: [...ALL_STUDENT_IDS],
      createdAt: twoDaysAgoIso,
      updatedAt: twoDaysAgoIso,
    },
    {
      id: 'assign-2',
      title: 'REST API Integration & Error Handling',
      description:
        'Implement asynchronous data fetching with loading skeletons, retry states, and graceful fallback UI. Submit a short Loom demo and source archive.',
      dueDate: getOffsetDateString(-2),
      driveLink: 'https://drive.google.com/drive/folders/joineazy-api-errors',
      createdBy: 'admin-1',
      assignedStudentIds: [...ALL_STUDENT_IDS],
      createdAt: twoDaysAgoIso,
      updatedAt: twoDaysAgoIso,
    },
    {
      id: 'assign-3',
      title: 'Responsive Tailwind Grid Workshop',
      description:
        'Convert the provided Figma wireframe into a responsive mobile-first dashboard layout supporting 375px, 768px, and 1440px breakpoints.',
      dueDate: getOffsetDateString(7),
      driveLink: 'https://drive.google.com/drive/folders/joineazy-tailwind-grid',
      createdBy: 'admin-1',
      assignedStudentIds: ['student-1', 'student-2', 'student-3'],
      createdAt: oneDayAgoIso,
      updatedAt: oneDayAgoIso,
    },
    {
      id: 'assign-4',
      title: 'TypeScript Generics & Utility Types',
      description:
        'Complete the type-safety exercises covering Pick, Omit, Record, and discriminated unions. Upload your completed tsconfig and solution files.',
      dueDate: getOffsetDateString(5),
      driveLink: 'https://drive.google.com/drive/folders/joineazy-ts-generics',
      createdBy: 'admin-2',
      assignedStudentIds: [...ALL_STUDENT_IDS],
      createdAt: twoDaysAgoIso,
      updatedAt: twoDaysAgoIso,
    },
    {
      id: 'assign-5',
      title: 'Web Accessibility (WCAG AA) Audit',
      description:
        'Audit the sample checkout flow for keyboard navigation, focus traps, ARIA labels, and color contrast. Upload your audit report.',
      dueDate: getOffsetDateString(-1),
      driveLink: 'https://drive.google.com/drive/folders/joineazy-a11y-audit',
      createdBy: 'admin-2',
      assignedStudentIds: ['student-1', 'student-4', 'student-5'],
      createdAt: twoDaysAgoIso,
      updatedAt: twoDaysAgoIso,
    },
  ];

  const submissions: Submission[] = [
    // assign-1: 3 of 5 submitted
    {
      assignmentId: 'assign-1',
      studentId: 'student-1',
      status: 'submitted',
      submittedAt: oneDayAgoIso,
      submissionMethod: 'direct',
      submissionFileName: 'react-hooks-aarav.zip',
      submissionUrl: 'https://github.com/aarav-sharma/react-hooks-lab',
      submissionNote: 'Implemented reusable modal and useFilteredAssignments hook with TypeScript generics.',
    },
    { assignmentId: 'assign-1', studentId: 'student-2', status: 'not-submitted' },
    {
      assignmentId: 'assign-1',
      studentId: 'student-3',
      status: 'submitted',
      submittedAt: twoDaysAgoIso,
      submissionMethod: 'drive',
    },
    { assignmentId: 'assign-1', studentId: 'student-4', status: 'not-submitted' },
    {
      assignmentId: 'assign-1',
      studentId: 'student-5',
      status: 'submitted',
      submittedAt: nowIso,
      submissionMethod: 'direct',
      submissionFileName: 'neha-hooks-assignment.pdf',
      submissionNote: 'Includes architecture diagram and hook usage summary.',
    },

    // assign-2 (overdue): 2 of 5 submitted, 3 overdue
    { assignmentId: 'assign-2', studentId: 'student-1', status: 'submitted', submittedAt: twoDaysAgoIso },
    { assignmentId: 'assign-2', studentId: 'student-2', status: 'not-submitted' },
    { assignmentId: 'assign-2', studentId: 'student-3', status: 'not-submitted' },
    { assignmentId: 'assign-2', studentId: 'student-4', status: 'submitted', submittedAt: oneDayAgoIso },
    { assignmentId: 'assign-2', studentId: 'student-5', status: 'not-submitted' },

    // assign-3 (selected students: 1, 2, 3): 1 of 3 submitted
    { assignmentId: 'assign-3', studentId: 'student-1', status: 'not-submitted' },
    { assignmentId: 'assign-3', studentId: 'student-2', status: 'submitted', submittedAt: oneDayAgoIso },
    { assignmentId: 'assign-3', studentId: 'student-3', status: 'not-submitted' },

    // assign-4 (prof B, all students): 2 of 5 submitted
    { assignmentId: 'assign-4', studentId: 'student-1', status: 'not-submitted' },
    { assignmentId: 'assign-4', studentId: 'student-2', status: 'submitted', submittedAt: oneDayAgoIso },
    { assignmentId: 'assign-4', studentId: 'student-3', status: 'submitted', submittedAt: twoDaysAgoIso },
    { assignmentId: 'assign-4', studentId: 'student-4', status: 'not-submitted' },
    { assignmentId: 'assign-4', studentId: 'student-5', status: 'not-submitted' },

    // assign-5 (prof B, overdue, selected: 1, 4, 5): 1 of 3 submitted
    { assignmentId: 'assign-5', studentId: 'student-1', status: 'not-submitted' },
    { assignmentId: 'assign-5', studentId: 'student-4', status: 'submitted', submittedAt: twoDaysAgoIso },
    { assignmentId: 'assign-5', studentId: 'student-5', status: 'not-submitted' },
  ];

  return { assignments, submissions };
}
