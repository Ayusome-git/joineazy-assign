import { useEffect, useId } from 'react';
import { Calendar, X } from 'lucide-react';
import { SEEDED_USERS } from '../../data/seedData';
import type { Assignment, Submission } from '../../types';
import {
  calculateAssignmentCompletion,
  getStudentSubmission,
} from '../../utils/assignmentUtils';
import {
  formatDueDate,
  formatTimestamp,
  getDisplayStatus,
} from '../../utils/dateUtils';
import { ProgressBar } from '../common/ProgressBar';
import { StatusBadge } from '../common/StatusBadge';

interface StudentStatusListModalProps {
  assignment: Assignment | null;
  submissions: Submission[];
  onClose: () => void;
}

export function StudentStatusListModal({
  assignment,
  submissions,
  onClose,
}: StudentStatusListModalProps) {
  const titleId = useId();

  useEffect(() => {
    if (!assignment) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [assignment, onClose]);

  if (!assignment) return null;

  const { totalAssigned, submittedCount, percentage } =
    calculateAssignmentCompletion(assignment, submissions);

  const studentRows = assignment.assignedStudentIds.map((studentId) => {
    const user = SEEDED_USERS.find((u) => u.id === studentId);
    const submission = getStudentSubmission(submissions, assignment.id, studentId);
    const rawStatus = submission?.status ?? 'not-submitted';
    const displayStatus = getDisplayStatus(assignment.dueDate, rawStatus);

    return {
      studentId,
      name: user?.name ?? studentId,
      email: user?.email ?? '',
      displayStatus,
      submittedAt: submission?.submittedAt,
    };
  });

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xl"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <div className="space-y-1">
            <h2
              id={titleId}
              className="text-lg font-semibold text-slate-900 dark:text-slate-100"
            >
              {assignment.title}
            </h2>
            <p className="inline-flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
              Due {formatDueDate(assignment.dueDate)}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close submission review"
            className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-6 py-5 space-y-5">
          {/* Completion Summary */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span className="font-medium text-slate-700 dark:text-slate-300">
                {submittedCount} of {totalAssigned} students submitted
              </span>
              <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                {percentage}%
              </span>
            </div>
            <ProgressBar
              percentage={percentage}
              label={`Completion: ${percentage}%`}
              tone={percentage === 100 ? 'emerald' : 'indigo'}
            />
          </div>

          {studentRows.length === 0 ? (
            <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-6">
              No students are currently assigned to this assignment.
            </p>
          ) : (
            <>
              {/* Desktop Table */}
              <div className="hidden sm:block overflow-hidden rounded-xl border border-slate-200 dark:border-slate-800">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    <tr>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Student
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Status
                      </th>
                      <th scope="col" className="px-4 py-3 font-medium">
                        Submitted At
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                    {studentRows.map((row) => (
                      <tr
                        key={row.studentId}
                        className="bg-white dark:bg-slate-900"
                      >
                        <td className="px-4 py-3">
                          <p className="font-medium text-slate-900 dark:text-slate-100">
                            {row.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            {row.email}
                          </p>
                        </td>
                        <td className="px-4 py-3">
                          <StatusBadge status={row.displayStatus} />
                        </td>
                        <td className="px-4 py-3 text-xs text-slate-600 dark:text-slate-400">
                          {row.displayStatus === 'submitted' && row.submittedAt
                            ? formatTimestamp(row.submittedAt)
                            : '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Mobile Stacked Cards */}
              <div className="sm:hidden space-y-2.5">
                {studentRows.map((row) => (
                  <div
                    key={row.studentId}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                          {row.name}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {row.email}
                        </p>
                      </div>
                      <StatusBadge status={row.displayStatus} />
                    </div>
                    {row.displayStatus === 'submitted' && row.submittedAt && (
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Submitted: {formatTimestamp(row.submittedAt)}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
