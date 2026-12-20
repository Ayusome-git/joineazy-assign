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
          <button
            type="button"
            onClick={() => onViewSubmissions(assignment)}
            className="text-left text-base font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 leading-snug transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
          >
            {assignment.title}
          </button>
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
            className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline"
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
            <span className="font-semibold text-blue-600 dark:text-blue-400">
              {percentage}%
            </span>
          </div>
          <ProgressBar
            percentage={percentage}
            label={`${assignment.title} completion: ${percentage}%`}
            tone={percentage === 100 ? 'green' : 'blue'}
          />
        </div>
      </div>

      <div className="mt-5 pt-4 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onViewSubmissions(assignment)}
          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 hover:bg-blue-100 dark:hover:bg-blue-900/60 px-3 py-1.5 text-xs font-medium text-blue-700 dark:text-blue-300 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          View submissions
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => onEdit(assignment)}
            aria-label={`Edit ${assignment.title}`}
            className="inline-flex items-center gap-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 px-2.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 cursor-pointer"
          >
            <Edit3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edit</span>
          </button>

          <button
            type="button"
            onClick={() => onDelete(assignment)}
            aria-label={`Delete ${assignment.title}`}
            className="inline-flex items-center gap-1 rounded-xl border border-red-200 dark:border-red-900/70 bg-red-50/70 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/60 px-2.5 py-1.5 text-xs font-medium text-red-700 dark:text-red-300 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600 cursor-pointer"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        </div>
      </div>
    </article>
  );
}
