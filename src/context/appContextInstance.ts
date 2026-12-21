import { createContext } from 'react';
import type {
  Assignment,
  AssignmentFormValues,
  Submission,
  SubmissionDetails,
  Theme,
  User,
} from '../types';

export interface ToastMessage {
  id: number;
  message: string;
  type: 'success' | 'error';
}

export interface AppContextValue {
  currentUser: User | null;
  users: User[];
  admins: User[];
  students: User[];
  assignments: Assignment[];
  submissions: Submission[];
  isLoading: boolean;
  isMutating: boolean;
  error: string | null;
  theme: Theme;
  toast: ToastMessage | null;
  login: (userId: string) => void;
  logout: () => void;
  registerStudent: (name: string, email: string) => Promise<User>;
  toggleTheme: () => void;
  clearError: () => void;
  dismissToast: () => void;
  retryLoad: () => Promise<void>;
  createAssignment: (values: AssignmentFormValues) => Promise<void>;
  updateAssignment: (assignmentId: string, values: AssignmentFormValues) => Promise<void>;
  deleteAssignment: (assignmentId: string) => Promise<void>;
  submitAssignment: (assignmentId: string, details?: SubmissionDetails) => Promise<void>;
  unsubmitAssignment: (assignmentId: string) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

export const AppContext = createContext<AppContextValue | undefined>(undefined);
