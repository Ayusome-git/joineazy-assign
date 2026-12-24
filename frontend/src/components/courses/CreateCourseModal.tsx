import { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import { getApiErrorMessage } from '../../services/api';
import type { CreateCoursePayload } from '../../services/course.service';
import type { CourseSummary } from '../../types';

interface CreateCourseModalProps {
  initialCourse?: CourseSummary | null;
  isBusy: boolean;
  onSubmit: (payload: CreateCoursePayload) => Promise<void>;
  onClose: () => void;
}

export function CreateCourseModal({
  initialCourse,
  isBusy,
  onSubmit,
  onClose,
}: CreateCourseModalProps) {
  const titleId = useId();
  const isEditing = Boolean(initialCourse);
  const [name, setName] = useState(() => initialCourse?.name ?? '');
  const [code, setCode] = useState(() => initialCourse?.code ?? '');
  const [semester, setSemester] = useState(() => initialCourse?.semester ?? '');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBusy, onClose]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedCode = code.trim();

    if (trimmedName.length < 2) {
      setError('Course name must be at least 2 characters.');
      return;
    }
    if (trimmedCode.length < 2) {
      setError('Course code must be at least 2 characters.');
      return;
    }

    setError(null);
    try {
      await onSubmit({
        name: trimmedName,
        code: trimmedCode.toUpperCase(),
        semester: semester.trim(),
      });
      onClose();
    } catch (err) {
      setError(
        getApiErrorMessage(
          err,
          isEditing ? 'Unable to update course.' : 'Unable to create course.'
        )
      );
    }
  };

  const inputClass =
    'w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-1 focus:ring-blue-600';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
      onClick={() => {
        if (!isBusy) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <h2
            id={titleId}
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {isEditing ? 'Edit Course' : 'Create Course'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close modal"
            className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleSubmit(e)} className="px-5 py-4 space-y-4">
          <div>
            <label
              htmlFor="course-name"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Course name <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <input
              id="course-name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setError(null);
              }}
              placeholder="e.g., Operating Systems"
              autoFocus
              className={inputClass}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label
                htmlFor="course-code"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Course code <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <input
                id="course-code"
                type="text"
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setError(null);
                }}
                placeholder="e.g., CS-301"
                className={inputClass}
              />
            </div>

            <div>
              <label
                htmlFor="course-semester"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Semester (optional)
              </label>
              <input
                id="course-semester"
                type="text"
                value={semester}
                onChange={(e) => setSemester(e.target.value)}
                placeholder="e.g., Spring 2027"
                className={inputClass}
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="rounded-md border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300"
            >
              {error}
            </p>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="rounded-md bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white disabled:opacity-60 cursor-pointer"
            >
              {isBusy
                ? 'Saving...'
                : isEditing
                ? 'Save Changes'
                : 'Create Course'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
