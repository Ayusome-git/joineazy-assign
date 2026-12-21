import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardList, Clock, SearchX } from 'lucide-react';
import {
  FilterControls,
  type FilterOption,
} from '../components/assignments/FilterControls';
import { MockSubmissionModal } from '../components/assignments/MockSubmissionModal';
import { StudentAssignmentCard } from '../components/assignments/StudentAssignmentCard';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ProgressBar } from '../components/common/ProgressBar';
import { useApp } from '../hooks/useApp';
import type {
  Assignment,
  DueDateFilter,
  StudentFilterStatus,
  StudentSortOption,
} from '../types';
import {
  calculateStudentProgress,
  getAssignmentsForStudent,
  getStudentSubmission,
  getStudentSubmissionStatus,
} from '../utils/assignmentUtils';
import { compareDueDates, getDisplayStatus, matchesDueDateFilter } from '../utils/dateUtils';

const STUDENT_FILTER_OPTIONS: FilterOption<StudentFilterStatus>[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'overdue', label: 'Overdue' },
  { value: 'submitted', label: 'Submitted' },
];

const STUDENT_SORT_OPTIONS: FilterOption<StudentSortOption>[] = [
  { value: 'due-asc', label: 'Due date: earliest first' },
  { value: 'due-desc', label: 'Due date: latest first' },
  { value: 'title-asc', label: 'Title: A to Z' },
];

export function StudentDashboard() {
  const {
    currentUser,
    assignments,
    submissions,
    submitAssignment,
    unsubmitAssignment,
    isMutating,
  } = useApp();
  const [pendingSubmitAssignment, setPendingSubmitAssignment] =
    useState<Assignment | null>(null);
  const [directSubmitAssignment, setDirectSubmitAssignment] =
    useState<Assignment | null>(null);
  const [unsubmitTarget, setUnsubmitTarget] = useState<Assignment | null>(null);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<StudentFilterStatus>('all');
  const [dueDateFilter, setDueDateFilter] = useState<DueDateFilter>('all');
  const [sort, setSort] = useState<StudentSortOption>('due-asc');

  const studentAssignments = useMemo(() => {
    if (!currentUser) return [];
    return getAssignmentsForStudent(assignments, currentUser.id);
  }, [assignments, currentUser]);

  const filteredAssignments = useMemo(() => {
    if (!currentUser) return [];
    const query = search.trim().toLowerCase();

    const filtered = studentAssignments.filter((assignment) => {
      if (query) {
        const matchesTitle = assignment.title.toLowerCase().includes(query);
        const matchesDesc = assignment.description.toLowerCase().includes(query);
        if (!matchesTitle && !matchesDesc) return false;
      }

      if (filter !== 'all') {
        const rawStatus = getStudentSubmissionStatus(
          submissions,
          assignment.id,
          currentUser.id
        );
        const displayStatus = getDisplayStatus(assignment.dueDate, rawStatus);
        if (displayStatus !== filter) return false;
      }

      if (!matchesDueDateFilter(assignment.dueDate, dueDateFilter)) {
        return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sort === 'due-asc') return compareDueDates(a.dueDate, b.dueDate);
      if (sort === 'due-desc') return compareDueDates(b.dueDate, a.dueDate);
      return a.title.localeCompare(b.title);
    });
  }, [studentAssignments, submissions, currentUser, search, filter, dueDateFilter, sort]);

  const progress = useMemo(() => {
    if (!currentUser) {
      return { total: 0, submitted: 0, pending: 0, overdue: 0, percentage: 0 };
    }
    return calculateStudentProgress(studentAssignments, submissions, currentUser.id);
  }, [studentAssignments, submissions, currentUser]);

  if (!currentUser) return null;

  const handleConfirmSubmission = async () => {
    if (!pendingSubmitAssignment) return;
    try {
      await submitAssignment(pendingSubmitAssignment.id, { method: 'drive' });
      setPendingSubmitAssignment(null);
    } catch {
      // Error is handled via context error state and toast
    }
  };

  const handleConfirmUnsubmit = async () => {
    if (!unsubmitTarget) return;
    try {
      await unsubmitAssignment(unsubmitTarget.id);
      setUnsubmitTarget(null);
    } catch {
      // Error is handled via context error state and toast
    }
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <section aria-label="Assignment statistics" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Total</span>
            <ClipboardList className="h-4 w-4 text-blue-600 dark:text-blue-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {progress.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Submitted</span>
            <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-green-700 dark:text-green-400">
            {progress.submitted}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Pending</span>
            <Clock className="h-4 w-4 text-amber-600 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-amber-700 dark:text-amber-400">
            {progress.pending}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Overdue</span>
            <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-red-700 dark:text-red-400">
            {progress.overdue}
          </p>
        </div>
      </section>

      {/* Overall Progress */}
      <section
        aria-label="Overall submission progress"
        className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs space-y-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Overall Progress
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {progress.submitted} of {progress.total} assignments submitted
            </p>
          </div>
          <span className="text-lg font-semibold text-blue-600 dark:text-blue-400">
            {progress.percentage}%
          </span>
        </div>
        <ProgressBar
          percentage={progress.percentage}
          label={`${progress.submitted} of ${progress.total} assignments submitted`}
        />
      </section>

      {/* Assignments List */}
      <section aria-label="Your assignments" className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Assigned Work
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Showing {filteredAssignments.length} of {studentAssignments.length} assignment
            {studentAssignments.length === 1 ? '' : 's'}
          </span>
        </div>

        {studentAssignments.length > 0 && (
          <FilterControls
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder="Search by title or description..."
            filter={filter}
            onFilterChange={setFilter}
            filterOptions={STUDENT_FILTER_OPTIONS}
            dueDateFilter={dueDateFilter}
            onDueDateFilterChange={setDueDateFilter}
            sort={sort}
            onSortChange={setSort}
            sortOptions={STUDENT_SORT_OPTIONS}
          />
        )}

        {studentAssignments.length === 0 ? (
          <EmptyState
            title="No assignments yet"
            description="No assignments have been assigned to you yet."
          />
        ) : filteredAssignments.length === 0 ? (
          <EmptyState
            icon={<SearchX className="h-6 w-6" aria-hidden="true" />}
            title="No matching assignments"
            description="No assignments match your search or selected filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setFilter('all');
                  setDueDateFilter('all');
                }}
                className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
              >
                Clear filters
              </button>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {filteredAssignments.map((assignment) => (
              <StudentAssignmentCard
                key={assignment.id}
                assignment={assignment}
                submission={getStudentSubmission(
                  submissions,
                  assignment.id,
                  currentUser.id
                )}
                onRequestSubmit={setPendingSubmitAssignment}
                onRequestDirectSubmit={setDirectSubmitAssignment}
                onRequestUnsubmit={setUnsubmitTarget}
              />
            ))}
          </div>
        )}
      </section>

      {/* Two-step Submission Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(pendingSubmitAssignment)}
        title="Confirm submission"
        description={
          pendingSubmitAssignment
            ? `Are you sure you have submitted "${pendingSubmitAssignment.title}" using the provided Drive link? This action will mark the assignment as submitted.`
            : ''
        }
        confirmLabel="Confirm Submission"
        cancelLabel="Cancel"
        variant="primary"
        isBusy={isMutating}
        onConfirm={() => void handleConfirmSubmission()}
        onCancel={() => setPendingSubmitAssignment(null)}
      />

      {/* In-app Mock Submission / Edit Modal */}
      {directSubmitAssignment && (
        <MockSubmissionModal
          key={directSubmitAssignment.id}
          assignment={directSubmitAssignment}
          initialSubmission={getStudentSubmission(
            submissions,
            directSubmitAssignment.id,
            currentUser.id
          )}
          isBusy={isMutating}
          onSubmit={submitAssignment}
          onClose={() => setDirectSubmitAssignment(null)}
        />
      )}

      {/* Unsubmit Confirmation Dialog */}
      <ConfirmDialog
        isOpen={Boolean(unsubmitTarget)}
        title="Unsubmit assignment?"
        description={
          unsubmitTarget
            ? `Are you sure you want to unsubmit "${unsubmitTarget.title}"? This will clear your submission details and mark the assignment as pending so you can resubmit before the due date.`
            : ''
        }
        confirmLabel="Unsubmit"
        cancelLabel="Cancel"
        variant="danger"
        isBusy={isMutating}
        onConfirm={() => void handleConfirmUnsubmit()}
        onCancel={() => setUnsubmitTarget(null)}
      />
    </div>
  );
}
