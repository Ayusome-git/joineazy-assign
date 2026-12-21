import { createInitialSeedData, SEEDED_USERS } from '../data/seedData';
import type {
  AppData,
  Assignment,
  AssignmentFormValues,
  Submission,
  SubmissionDetails,
  Theme,
  User,
} from '../types';
import { isWithinDueDate } from '../utils/dateUtils';

const DATA_STORAGE_KEY = 'joineazy_assign_data_v1';
const USERS_STORAGE_KEY = 'joineazy_assign_users_v1';
const USER_STORAGE_KEY = 'joineazy_assign_user_v1';
const THEME_STORAGE_KEY = 'joineazy_assign_theme_v1';

const MOCK_DELAY_MS = 240;

function delay(ms: number = MOCK_DELAY_MS): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function isValidAppData(value: unknown): value is AppData {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AppData>;
  return Array.isArray(candidate.assignments) && Array.isArray(candidate.submissions);
}

export function loadAppDataSync(): AppData {
  try {
    const raw = window.localStorage.getItem(DATA_STORAGE_KEY);
    if (!raw) {
      const seed = createInitialSeedData();
      saveAppDataSync(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidAppData(parsed)) {
      const seed = createInitialSeedData();
      saveAppDataSync(seed);
      return seed;
    }
    return parsed;
  } catch {
    const seed = createInitialSeedData();
    try {
      saveAppDataSync(seed);
    } catch {
      // Ignore storage write failures in restricted environments
    }
    return seed;
  }
}

export function saveAppDataSync(data: AppData): void {
  try {
    window.localStorage.setItem(DATA_STORAGE_KEY, JSON.stringify(data));
  } catch {
    throw new Error('We could not save your changes to local storage. Please try again.');
  }
}

function isValidUsersList(value: unknown): value is User[] {
  return (
    Array.isArray(value) &&
    value.length > 0 &&
    value.every(
      (item) =>
        item &&
        typeof item === 'object' &&
        typeof (item as User).id === 'string' &&
        typeof (item as User).name === 'string' &&
        typeof (item as User).email === 'string' &&
        ((item as User).role === 'admin' || (item as User).role === 'student')
    )
  );
}

export function loadUsersSync(): User[] {
  try {
    const raw = window.localStorage.getItem(USERS_STORAGE_KEY);
    if (!raw) {
      const seed = [...SEEDED_USERS];
      saveUsersSync(seed);
      return seed;
    }
    const parsed: unknown = JSON.parse(raw);
    if (!isValidUsersList(parsed)) {
      const seed = [...SEEDED_USERS];
      saveUsersSync(seed);
      return seed;
    }
    return parsed;
  } catch {
    return [...SEEDED_USERS];
  }
}

export function saveUsersSync(users: User[]): void {
  try {
    window.localStorage.setItem(USERS_STORAGE_KEY, JSON.stringify(users));
  } catch {
    throw new Error('We could not save the user list to local storage. Please try again.');
  }
}

export async function registerStudentApi(
  name: string,
  email: string
): Promise<{ users: User[]; created: User }> {
  await delay();
  const trimmedName = name.trim();
  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedName) {
    throw new Error('Student name is required.');
  }
  if (!trimmedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
    throw new Error('Please enter a valid email address.');
  }

  const users = loadUsersSync();
  const duplicate = users.some((u) => u.email.toLowerCase() === trimmedEmail);
  if (duplicate) {
    throw new Error('An account with this email is already registered.');
  }

  const created: User = {
    id: `student-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: trimmedName,
    email: trimmedEmail,
    role: 'student',
  };

  const nextUsers = [...users, created];
  saveUsersSync(nextUsers);
  return { users: nextUsers, created };
}

export function getStoredUserId(): string | null {
  try {
    return window.localStorage.getItem(USER_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function setStoredUserId(userId: string | null): void {
  try {
    if (userId) {
      window.localStorage.setItem(USER_STORAGE_KEY, userId);
    } else {
      window.localStorage.removeItem(USER_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function getStoredTheme(): Theme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  } catch {
    return 'light';
  }
}

export function setStoredTheme(theme: Theme): void {
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // Ignore storage errors
  }
}

export async function fetchAppData(): Promise<AppData> {
  await delay();
  return loadAppDataSync();
}

function resolveTargetStudentIds(values: AssignmentFormValues): string[] {
  if (values.audience === 'all') {
    return loadUsersSync()
      .filter((u) => u.role === 'student')
      .map((u) => u.id);
  }
  return Array.from(new Set(values.assignedStudentIds));
}

export async function createAssignmentApi(
  values: AssignmentFormValues,
  createdBy: string
): Promise<{ data: AppData; created: Assignment }> {
  await delay();
  const current = loadAppDataSync();
  const nowIso = new Date().toISOString();
  const assignedStudentIds = resolveTargetStudentIds(values);

  const created: Assignment = {
    id: `assign-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    title: values.title.trim(),
    description: values.description.trim(),
    dueDate: values.dueDate,
    driveLink: values.driveLink.trim(),
    createdBy,
    assignedStudentIds,
    createdAt: nowIso,
    updatedAt: nowIso,
  };

  const newSubmissions: Submission[] = assignedStudentIds.map((studentId) => ({
    assignmentId: created.id,
    studentId,
    status: 'not-submitted',
  }));

  const nextData: AppData = {
    assignments: [created, ...current.assignments],
    submissions: [...current.submissions, ...newSubmissions],
  };

  saveAppDataSync(nextData);
  return { data: nextData, created };
}

export async function updateAssignmentApi(
  assignmentId: string,
  values: AssignmentFormValues,
  actorId: string
): Promise<{ data: AppData; updated: Assignment }> {
  await delay();
  const current = loadAppDataSync();
  const existing = current.assignments.find((a) => a.id === assignmentId);

  if (!existing) {
    throw new Error('Assignment not found.');
  }
  if (existing.createdBy !== actorId) {
    throw new Error('You do not have permission to edit this assignment.');
  }

  const assignedStudentIds = resolveTargetStudentIds(values);
  const assignedSet = new Set(assignedStudentIds);

  const updated: Assignment = {
    ...existing,
    title: values.title.trim(),
    description: values.description.trim(),
    dueDate: values.dueDate,
    driveLink: values.driveLink.trim(),
    assignedStudentIds,
    updatedAt: new Date().toISOString(),
  };

  // Preserve valid existing submissions for retained students; remove unassigned students
  const retainedSubmissions = current.submissions.filter(
    (s) => s.assignmentId !== assignmentId || assignedSet.has(s.studentId)
  );

  // Add default not-submitted records for newly assigned students
  const existingStudentIdsForAssignment = new Set(
    retainedSubmissions
      .filter((s) => s.assignmentId === assignmentId)
      .map((s) => s.studentId)
  );

  const addedSubmissions: Submission[] = assignedStudentIds
    .filter((id) => !existingStudentIdsForAssignment.has(id))
    .map((studentId) => ({
      assignmentId,
      studentId,
      status: 'not-submitted',
    }));

  const nextData: AppData = {
    assignments: current.assignments.map((a) => (a.id === assignmentId ? updated : a)),
    submissions: [...retainedSubmissions, ...addedSubmissions],
  };

  saveAppDataSync(nextData);
  return { data: nextData, updated };
}

export async function deleteAssignmentApi(
  assignmentId: string,
  actorId: string
): Promise<AppData> {
  await delay();
  const current = loadAppDataSync();
  const existing = current.assignments.find((a) => a.id === assignmentId);

  if (!existing) {
    throw new Error('Assignment not found.');
  }
  if (existing.createdBy !== actorId) {
    throw new Error('You do not have permission to delete this assignment.');
  }

  const nextData: AppData = {
    assignments: current.assignments.filter((a) => a.id !== assignmentId),
    submissions: current.submissions.filter((s) => s.assignmentId !== assignmentId),
  };

  saveAppDataSync(nextData);
  return nextData;
}

export async function submitAssignmentApi(
  assignmentId: string,
  studentId: string,
  details?: SubmissionDetails
): Promise<AppData> {
  await delay();
  const current = loadAppDataSync();
  const assignment = current.assignments.find((a) => a.id === assignmentId);

  if (!assignment || !assignment.assignedStudentIds.includes(studentId)) {
    throw new Error('You are not assigned to this assignment.');
  }

  const submittedAt = new Date().toISOString();
  const submissionFields: Partial<Submission> = {
    status: 'submitted',
    submittedAt,
    submissionMethod: details?.method ?? 'drive',
    submissionNote: details?.note?.trim() || undefined,
    submissionFileName: details?.fileName?.trim() || undefined,
    submissionUrl: details?.url?.trim() || undefined,
  };

  const existingIdx = current.submissions.findIndex(
    (s) => s.assignmentId === assignmentId && s.studentId === studentId
  );

  if (
    existingIdx >= 0 &&
    current.submissions[existingIdx].status === 'submitted' &&
    !isWithinDueDate(assignment.dueDate)
  ) {
    throw new Error('This assignment is past its due date and can no longer be edited.');
  }

  let nextSubmissions: Submission[];
  if (existingIdx >= 0) {
    nextSubmissions = current.submissions.map((s, idx) =>
      idx === existingIdx ? { ...s, ...submissionFields } : s
    );
  } else {
    nextSubmissions = [
      ...current.submissions,
      { assignmentId, studentId, status: 'submitted', ...submissionFields },
    ];
  }

  const nextData: AppData = {
    ...current,
    submissions: nextSubmissions,
  };

  saveAppDataSync(nextData);
  return nextData;
}

export async function unsubmitAssignmentApi(
  assignmentId: string,
  studentId: string
): Promise<AppData> {
  await delay();
  const current = loadAppDataSync();
  const assignment = current.assignments.find((a) => a.id === assignmentId);

  if (!assignment || !assignment.assignedStudentIds.includes(studentId)) {
    throw new Error('You are not assigned to this assignment.');
  }

  if (!isWithinDueDate(assignment.dueDate)) {
    throw new Error(
      'This assignment is past its due date and can no longer be unsubmitted.'
    );
  }

  const nextSubmissions: Submission[] = current.submissions.map((s) =>
    s.assignmentId === assignmentId && s.studentId === studentId
      ? { assignmentId, studentId, status: 'not-submitted' }
      : s
  );

  const nextData: AppData = {
    ...current,
    submissions: nextSubmissions,
  };

  saveAppDataSync(nextData);
  return nextData;
}

export async function resetDemoDataApi(): Promise<{ data: AppData; users: User[] }> {
  await delay();
  const seed = createInitialSeedData();
  const seedUsers = [...SEEDED_USERS];
  saveAppDataSync(seed);
  saveUsersSync(seedUsers);
  return { data: seed, users: seedUsers };
}
