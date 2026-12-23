import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import type { CourseSummary } from '../../types';

interface CourseCardProps {
  course: CourseSummary;
  to: string;
  role: 'PROFESSOR' | 'STUDENT';
  onEdit?: (course: CourseSummary) => void;
  onDelete?: (course: CourseSummary) => void;
}

export function CourseCard({
  course,
  to,
  role,
  onEdit,
  onDelete,
}: CourseCardProps) {
  const isProfessor = role === 'PROFESSOR';

  return (
    <div className="group flex flex-col justify-between rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 hover:border-slate-300 dark:hover:border-slate-700 hover:shadow-xs transition-all duration-150">
      <div className="space-y-2">
        <div className="flex items-start justify-between gap-2">
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {course.code}
            {course.semester ? ` · ${course.semester}` : ''}
          </span>
          {!isProfessor &&
            typeof course.pendingCount === 'number' &&
            course.pendingCount > 0 && (
              <span className="rounded-md border border-amber-200 dark:border-amber-800/70 bg-amber-50 dark:bg-amber-950/50 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
                {course.pendingCount} pending
              </span>
            )}
          {isProfessor && (onEdit || onDelete) && (
            <div className="flex items-center gap-2 text-xs font-medium shrink-0">
              {onEdit && (
                <button
                  type="button"
                  onClick={() => onEdit(course)}
                  aria-label={`Edit ${course.name}`}
                  className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:underline cursor-pointer"
                >
                  Edit
                </button>
              )}
              {onDelete && (
                <button
                  type="button"
                  onClick={() => onDelete(course)}
                  aria-label={`Delete ${course.name}`}
                  className="text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                >
                  Delete
                </button>
              )}
            </div>
          )}
        </div>

        <Link
          to={to}
          className="block text-base font-semibold text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 leading-snug focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded"
        >
          {course.name}
        </Link>

        {!isProfessor && (
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {course.professor.name}
          </p>
        )}
      </div>

      <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
        <span className="text-slate-600 dark:text-slate-400">
          {isProfessor ? (
            <>
              {course.studentCount ?? 0} student
              {course.studentCount === 1 ? '' : 's'}
              {' · '}
              {course.assignmentCount} assignment
              {course.assignmentCount === 1 ? '' : 's'}
            </>
          ) : (
            <>
              {course.assignmentCount} assignment
              {course.assignmentCount === 1 ? '' : 's'}
            </>
          )}
        </span>

        <Link
          to={to}
          className="inline-flex items-center gap-1 font-medium text-blue-600 dark:text-blue-400 hover:underline"
        >
          View assignments
          <ArrowRight
            className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform"
            aria-hidden="true"
          />
        </Link>
      </div>
    </div>
  );
}
