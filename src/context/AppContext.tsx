import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createAssignmentApi,
  deleteAssignmentApi,
  fetchAppData,
  getStoredTheme,
  getStoredUserId,
  loadUsersSync,
  registerStudentApi,
  resetDemoDataApi,
  setStoredTheme,
  setStoredUserId,
  submitAssignmentApi,
  unsubmitAssignmentApi,
  updateAssignmentApi,
} from '../services/storage';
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

interface AppContextValue {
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

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [users, setUsers] = useState<User[]>(() => loadUsersSync());

  const [currentUser, setCurrentUser] = useState<User | null>(() => {
    const storedId = getStoredUserId();
    if (!storedId) return null;
    return loadUsersSync().find((u) => u.id === storedId) ?? null;
  });

  const admins = useMemo(() => users.filter((u) => u.role === 'admin'), [users]);
  const students = useMemo(() => users.filter((u) => u.role === 'student'), [users]);

  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isMutating, setIsMutating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [theme, setTheme] = useState<Theme>(() => getStoredTheme());
  const [toast, setToast] = useState<ToastMessage | null>(null);

  const showToast = useCallback((message: string, type: 'success' | 'error' = 'success') => {
    setToast({ id: Date.now(), message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => {
      setToast(null);
    }, 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    setStoredTheme(theme);
  }, [theme]);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchAppData();
      setAssignments(data.assignments);
      setSubmissions(data.submissions);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Unable to load assignments. Please try again.';
      setError(msg);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const login = useCallback(
    (userId: string) => {
      const user = users.find((u) => u.id === userId) ?? null;
      setCurrentUser(user);
      setStoredUserId(user ? user.id : null);
      setError(null);
    },
    [users]
  );

  const registerStudent = useCallback(
    async (name: string, email: string): Promise<User> => {
      setIsMutating(true);
      setError(null);
      try {
        const { users: nextUsers, created } = await registerStudentApi(name, email);
        setUsers(nextUsers);
        showToast(`${created.name} registered successfully.`);
        return created;
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'We could not register this student. Please try again.';
        showToast(msg, 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [showToast]
  );

  const logout = useCallback(() => {
    setCurrentUser(null);
    setStoredUserId(null);
    setError(null);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'));
  }, []);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const createAssignment = useCallback(
    async (values: AssignmentFormValues) => {
      if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Only professors can create assignments.');
      }
      setIsMutating(true);
      setError(null);
      try {
        const { data } = await createAssignmentApi(values, currentUser.id);
        setAssignments(data.assignments);
        setSubmissions(data.submissions);
        showToast('Assignment created successfully.');
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'We could not create the assignment. Please try again.';
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, showToast]
  );

  const updateAssignment = useCallback(
    async (assignmentId: string, values: AssignmentFormValues) => {
      if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Only professors can edit assignments.');
      }
      setIsMutating(true);
      setError(null);
      try {
        const { data } = await updateAssignmentApi(assignmentId, values, currentUser.id);
        setAssignments(data.assignments);
        setSubmissions(data.submissions);
        showToast('Assignment updated.');
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'We could not save your changes. Please try again.';
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, showToast]
  );

  const deleteAssignment = useCallback(
    async (assignmentId: string) => {
      if (!currentUser || currentUser.role !== 'admin') {
        throw new Error('Only professors can delete assignments.');
      }
      setIsMutating(true);
      setError(null);
      try {
        const data = await deleteAssignmentApi(assignmentId, currentUser.id);
        setAssignments(data.assignments);
        setSubmissions(data.submissions);
        showToast('Assignment deleted.');
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'We could not delete the assignment. Please try again.';
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, showToast]
  );

  const submitAssignment = useCallback(
    async (assignmentId: string, details?: SubmissionDetails) => {
      if (!currentUser || currentUser.role !== 'student') {
        throw new Error('Only students can submit assignments.');
      }
      setIsMutating(true);
      setError(null);
      try {
        const data = await submitAssignmentApi(assignmentId, currentUser.id, details);
        setAssignments(data.assignments);
        setSubmissions(data.submissions);
        showToast(
          details?.method === 'direct'
            ? 'Mock submission uploaded successfully.'
            : 'Assignment marked as submitted.'
        );
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'We could not record your submission. Please try again.';
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, showToast]
  );

  const unsubmitAssignment = useCallback(
    async (assignmentId: string) => {
      if (!currentUser || currentUser.role !== 'student') {
        throw new Error('Only students can unsubmit assignments.');
      }
      setIsMutating(true);
      setError(null);
      try {
        const data = await unsubmitAssignmentApi(assignmentId, currentUser.id);
        setAssignments(data.assignments);
        setSubmissions(data.submissions);
        showToast('Submission removed. You can resubmit before the due date.');
      } catch (err) {
        const msg =
          err instanceof Error
            ? err.message
            : 'We could not remove your submission. Please try again.';
        setError(msg);
        showToast(msg, 'error');
        throw err;
      } finally {
        setIsMutating(false);
      }
    },
    [currentUser, showToast]
  );

  const resetDemoData = useCallback(async () => {
    setIsMutating(true);
    setError(null);
    try {
      const { data, users: seedUsers } = await resetDemoDataApi();
      setAssignments(data.assignments);
      setSubmissions(data.submissions);
      setUsers(seedUsers);
      showToast('Demo data restored.');
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to reset demo data.';
      setError(msg);
      showToast(msg, 'error');
    } finally {
      setIsMutating(false);
    }
  }, [showToast]);

  const value = useMemo<AppContextValue>(
    () => ({
      currentUser,
      users,
      admins,
      students,
      assignments,
      submissions,
      isLoading,
      isMutating,
      error,
      theme,
      toast,
      login,
      logout,
      registerStudent,
      toggleTheme,
      clearError,
      dismissToast,
      retryLoad: loadData,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      submitAssignment,
      unsubmitAssignment,
      resetDemoData,
    }),
    [
      currentUser,
      users,
      admins,
      students,
      assignments,
      submissions,
      isLoading,
      isMutating,
      error,
      theme,
      toast,
      login,
      logout,
      registerStudent,
      toggleTheme,
      clearError,
      dismissToast,
      loadData,
      createAssignment,
      updateAssignment,
      deleteAssignment,
      submitAssignment,
      unsubmitAssignment,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
