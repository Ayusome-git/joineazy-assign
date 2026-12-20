import {
  Calendar,
  Edit3,
  ExternalLink,
  Eye,
  Trash2,
  Users,
} from 'lucide-react';
import type { Assignment, Submission } from '../../types';
import { calculateAssignmentCompletion } from '../../utils/assignmentUtils';
import { formatDueDate } from '../../utils/dateUtils';
import { ProgressBar } from '../common/ProgressBar';

interface AdminAssignmentCardProps {
  assignment: Assignment;
  submissions: Submission[];
  onViewSubmissions: (assignment: Assignment) => void;
  onEdit: (assignment: Assignment) => void;
  onDelete: (assignment: Assignment) => void;
}

export function AdminAssignmentCard({
  assignment,
  submissions,
  onViewSubmissions,
  onEdit,
  onDelete,
}: AdminAssignmentCardProps) {
  const { totalAssigned, submittedCount, percentage } = calculateAssignmentCompletion(
    assignment,
    submissions
  );

  return (
    <article className="flex flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-xs transition-all duration-150 hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700">
      <div className="space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-snug">
            {assignment.title}
          </h3>
          <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 dark:bg-slate-800 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300 shrink-0">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            {totalAssigned} student{totalAssigned === 1 ? '' : 's'}
          </span>
        </div>

        <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-3">
          {assignment.description}
        </p>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500 dark:text-slate-400">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            Due {formatDueDate(assignment.dueDate)}
          </span>
          <a
            href={assignment.driveLink}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Open Drive link for ${assignment.title} in a new tab`}
            className="inline-flex items-center gap-1 font-medium text-indigo-600 dark:text-indigo-400 hover:underline"
          >
            <span>Drive Link</span>
            <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
          </a>
        </div>

        <div className="pt-2 space-y-1.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {submittedCount} / {totalAssigned} students submitted
            </span>
            <span className="font-semibold text-indigo-600 dark:text-indigo-400">
              {percentage}%
            </span>
          </div>
          <ProgressBar
            percentage={percentage}
            label={`${assignment.title} completion: ${percentage}%`}
            tone={percentage === 100 ? 'emerald' : 'indigo'}
          />
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onViewSubmissions(assignment)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-50 dark:bg-indigo-950/50 hover:bg-indigo-100 dark:hover:bg-indigo-900/60 px-3 py-1.5 text-xs font-medium text-indigo-700 dark:text-indigo-300 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          View submissions
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(assignment)}
            aria-label={`Edit ${assignment.title}`}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-600 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(assignment)}
            aria-label={`Delete ${assignment.title}`}
            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 dark:border-rose-900/70 bg-rose-50/70 dark:bg-rose-950/30 hover:bg-rose-100 dark:hover:bg-rose-950/60 px-2.5 py-1.5 text-xs font-medium text-rose-700 dark:text-rose-300 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </article>
  );
}
