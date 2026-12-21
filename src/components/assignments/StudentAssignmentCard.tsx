import { Calendar, CheckCircle2, Edit3, ExternalLink, FileText, RotateCcw, Upload, UserCheck } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Assignment, Submission } from '../../types';
import { formatDueDate, formatTimestamp, getDisplayStatus, isWithinDueDate } from '../../utils/dateUtils';
import { StatusBadge } from '../common/StatusBadge';

interface StudentAssignmentCardProps {
  assignment: Assignment;
  submission?: Submission;
  onRequestSubmit: (assignment: Assignment) => void;
  onRequestDirectSubmit: (assignment: Assignment) => void;
  onRequestUnsubmit: (assignment: Assignment) => void;
}

export function StudentAssignmentCard({
  assignment,
  submission,
  onRequestSubmit,
  onRequestDirectSubmit,
  onRequestUnsubmit,
}: StudentAssignmentCardProps) {
  const { users } = useApp();
  const rawStatus = submission?.status ?? 'not-submitted';
  const displayStatus = getDisplayStatus(assignment.dueDate, rawStatus);
  const isSubmitted = displayStatus === 'submitted';
  const isOverdue = displayStatus === 'overdue';
  const canModifySubmission = isSubmitted && isWithinDueDate(assignment.dueDate);

  const professorName =
    users.find((u) => u.id === assignment.createdBy)?.name ?? 'Professor';

  const hasDirectDetails =
    submission?.submissionFileName ||
    submission?.submissionUrl ||
    submission?.submissionNote;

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
          <div className="space-y-2 pt-1">
            <p className="text-xs text-green-700 dark:text-green-400 flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              Submitted on {formatTimestamp(submission.submittedAt)}
              {submission.submissionMethod === 'direct' ? ' (direct upload)' : ''}
            </p>

            {hasDirectDetails && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-3 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                {submission.submissionFileName && (
                  <p className="flex items-center gap-1.5 font-medium text-slate-800 dark:text-slate-200">
                    <FileText className="h-3.5 w-3.5 text-blue-600 dark:text-blue-400 shrink-0" aria-hidden="true" />
                    <span className="truncate">{submission.submissionFileName}</span>
                  </p>
                )}
                {submission.submissionUrl && (
                  <a
                    href={submission.submissionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline break-all"
                  >
                    <span>{submission.submissionUrl}</span>
                    <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                  </a>
                )}
                {submission.submissionNote && (
                  <p className="leading-relaxed">{submission.submissionNote}</p>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2.5">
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
          canModifySubmission ? (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onRequestDirectSubmit(assignment)}
                aria-label={`Edit submission for ${assignment.title}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
              >
                <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
                Edit
              </button>
              <button
                type="button"
                onClick={() => onRequestUnsubmit(assignment)}
                aria-label={`Unsubmit ${assignment.title}`}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/60 px-3 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                Unsubmit
              </button>
            </div>
          ) : (
            <span className="inline-flex items-center gap-1.5 rounded-xl bg-green-50 dark:bg-green-950/40 px-3 py-1.5 text-xs font-medium text-green-700 dark:text-green-300">
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              Completed
            </span>
          )
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onRequestDirectSubmit(assignment)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-50 dark:hover:bg-slate-700 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
            >
              <Upload className="h-3.5 w-3.5" aria-hidden="true" />
              Submit here
            </button>
            <button
              type="button"
              onClick={() => onRequestSubmit(assignment)}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 active:bg-blue-800 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
            >
              Yes, I have submitted
            </button>
          </div>
        )}
      </div>
    </article>
  );
}
