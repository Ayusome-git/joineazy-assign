import { useMemo, useState } from 'react';
import { AlertCircle, CheckCircle2, ClipboardList, Clock } from 'lucide-react';
import { StudentAssignmentCard } from '../components/assignments/StudentAssignmentCard';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { ProgressBar } from '../components/common/ProgressBar';
import { useApp } from '../context/AppContext';
import type { Assignment } from '../types';
import {
  calculateStudentProgress,
  getAssignmentsForStudent,
  getStudentSubmission,
} from '../utils/assignmentUtils';

export function StudentDashboard() {
  const { currentUser, assignments, submissions, submitAssignment, isMutating } = useApp();
  const [pendingSubmitAssignment, setPendingSubmitAssignment] =
    useState<Assignment | null>(null);

  const studentAssignments = useMemo(() => {
    if (!currentUser) return [];
    return getAssignmentsForStudent(assignments, currentUser.id);
  }, [assignments, currentUser]);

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
      await submitAssignment(pendingSubmitAssignment.id);
      setPendingSubmitAssignment(null);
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
            <ClipboardList className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {progress.total}
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 shadow-xs">
          <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium uppercase tracking-wider">Submitted</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-emerald-700 dark:text-emerald-400">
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
            <AlertCircle className="h-4 w-4 text-rose-600 dark:text-rose-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-semibold text-rose-700 dark:text-rose-400">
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
          <span className="text-lg font-semibold text-indigo-600 dark:text-indigo-400">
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
            Showing {studentAssignments.length} assignment{studentAssignments.length === 1 ? '' : 's'}
          </span>
        </div>

        {studentAssignments.length === 0 ? (
          <EmptyState
            title="No assignments yet"
            description="No assignments have been assigned to you yet."
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {studentAssignments.map((assignment) => (
              <StudentAssignmentCard
                key={assignment.id}
                assignment={assignment}
                submission={getStudentSubmission(
                  submissions,
                  assignment.id,
                  currentUser.id
                )}
                onRequestSubmit={setPendingSubmitAssignment}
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
    </div>
  );
}
