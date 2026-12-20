import { Calendar, CheckCircle2, ExternalLink, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Assignment, Submission } from '../../types';
import { formatDueDate, formatTimestamp, getDisplayStatus } from '../../utils/dateUtils';
import { StatusBadge } from '../common/StatusBadge';

interface StudentAssignmentCardProps {
  assignment: Assignment;
  submission?: Submission;
  onRequestSubmit: (assignment: Assignment) => void;
}

export function StudentAssignmentCard({
  assignment,
  submission,
  onRequestSubmit,
}: StudentAssignmentCardProps) {
  const { users } = useApp();
  const rawStatus = submission?.status ?? 'not-submitted';
  const displayStatus = getDisplayStatus(assignment.dueDate, rawStatus);
  const isSubmitted = displayStatus === 'submitted';
  const isOverdue = displayStatus === 'overdue';

  const professorName =
    users.find((u) => u.id === assignment.createdBy)?.name ?? 'Professor';

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl border bg-white dark:bg-slate-900 p-5 shadow-xs transition-all duration-150 hover:shadow-md ${
        isOverdue
          ? 'border-red-300 dark:border-red-800/80'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      }`}
    >
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {assignment.title}
          </h3>
          <StatusBadge status={displayStatus} />
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
          {assignment.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-1 text-xs text-slate-500 dark:text-slate-400">
          <span
            className={`inline-flex items-center gap-1.5 ${
              isOverdue ? 'font-medium text-red-600 dark:text-red-400' : ''
            }`}
          >
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Due {formatDueDate(assignment.dueDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <UserCheck className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            {professorName}
          </span>
        </div>

        {isSubmitted && submission?.submittedAt && (
          <p className="text-xs text-green-700 dark:text-green-400 flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Submitted on {formatTimestamp(submission.submittedAt)}
          </p>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <a
          href={assignment.driveLink}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Open submission Drive link for ${assignment.title} in a new tab`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-md"
        >
          <span>Open Drive Link</span>
          <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
        </a>

        {isSubmitted ? (
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-green-50 dark:bg-green-950/40 px-3 py-1.5 text-xs font-medium text-green-700 dark:text-green-300">
            <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
            Completed
          </span>
        ) : (
          <button
            type="button"
            onClick={() => onRequestSubmit(assignment)}
            className="inline-flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            Yes, I have submitted
          </button>
        )}
      </div>
    </article>
  );
}
