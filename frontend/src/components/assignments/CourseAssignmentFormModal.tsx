import { useEffect, useId, useState } from 'react';
import { X } from 'lucide-react';
import type {
  AssignmentFormValues,
  ProfessorAssignment,
  SubmissionType,
} from '../../types';
import {
  getDefaultDeadlineLocal,
  toDateTimeLocalValue,
} from '../../utils/dateUtils';

interface CourseAssignmentFormModalProps {
  initialAssignment: ProfessorAssignment | null;
  isBusy: boolean;
  onSubmit: (values: AssignmentFormValues) => Promise<void>;
  onClose: () => void;
}

interface FormErrors {
  title?: string;
  description?: string;
  deadline?: string;
  oneDriveLink?: string;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function CourseAssignmentFormModal({
  initialAssignment,
  isBusy,
  onSubmit,
  onClose,
}: CourseAssignmentFormModalProps) {
  const titleId = useId();
  const [title, setTitle] = useState(() => initialAssignment?.title ?? '');
  const [description, setDescription] = useState(
    () => initialAssignment?.description ?? ''
  );
  const [deadline, setDeadline] = useState(() =>
    initialAssignment
      ? toDateTimeLocalValue(initialAssignment.deadline)
      : getDefaultDeadlineLocal(7)
  );
  const [oneDriveLink, setOneDriveLink] = useState(
    () => initialAssignment?.oneDriveLink ?? ''
  );
  const [submissionType, setSubmissionType] = useState<SubmissionType>(
    () => initialAssignment?.submissionType ?? 'INDIVIDUAL'
  );
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBusy, onClose]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (title.trim().length < 2) next.title = 'Title is required.';
    if (description.trim().length < 5)
      next.description = 'Description must be at least 5 characters.';
    if (!deadline) next.deadline = 'Deadline date and time are required.';
    if (!oneDriveLink.trim()) {
      next.oneDriveLink = 'OneDrive link is required.';
    } else if (!isValidHttpUrl(oneDriveLink)) {
      next.oneDriveLink = 'Enter a valid URL starting with http:// or https://.';
    }
    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    const isoDeadline = new Date(deadline).toISOString();
    await onSubmit({
      title: title.trim(),
      description: description.trim(),
      deadline: isoDeadline,
      oneDriveLink: oneDriveLink.trim(),
      submissionType,
    });
    onClose();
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
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <h2
            id={titleId}
            className="text-base font-semibold text-slate-900 dark:text-slate-100"
          >
            {initialAssignment ? 'Edit Assignment' : 'Create Assignment'}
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

        <form
          onSubmit={(e) => void handleSubmit(e)}
          className="overflow-y-auto px-5 py-4 space-y-4"
        >
          <div>
            <label
              htmlFor="assignment-title"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Title <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <input
              id="assignment-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                setErrors((p) => ({ ...p, title: undefined }));
              }}
              aria-invalid={Boolean(errors.title)}
              placeholder="e.g., Normalization & BCNF Report"
              className={inputClass}
            />
            {errors.title && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assignment-desc"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              Description <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <textarea
              id="assignment-desc"
              rows={3}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                setErrors((p) => ({ ...p, description: undefined }));
              }}
              aria-invalid={Boolean(errors.description)}
              placeholder="Describe deliverables and instructions..."
              className={inputClass}
            />
            {errors.description && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="assignment-deadline"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Deadline (date &amp; time) <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <input
                id="assignment-deadline"
                type="datetime-local"
                value={deadline}
                onChange={(e) => {
                  setDeadline(e.target.value);
                  setErrors((p) => ({ ...p, deadline: undefined }));
                }}
                aria-invalid={Boolean(errors.deadline)}
                className={inputClass}
              />
              {errors.deadline && (
                <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.deadline}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="assignment-type"
                className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
              >
                Submission Type <span className="text-red-500" aria-hidden="true">*</span>
              </label>
              <select
                id="assignment-type"
                value={submissionType}
                onChange={(e) =>
                  setSubmissionType(e.target.value as SubmissionType)
                }
                className={inputClass}
              >
                <option value="INDIVIDUAL">Individual</option>
                <option value="GROUP">Group</option>
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="assignment-onedrive"
              className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1"
            >
              OneDrive Link <span className="text-red-500" aria-hidden="true">*</span>
            </label>
            <input
              id="assignment-onedrive"
              type="url"
              value={oneDriveLink}
              onChange={(e) => {
                setOneDriveLink(e.target.value);
                setErrors((p) => ({ ...p, oneDriveLink: undefined }));
              }}
              aria-invalid={Boolean(errors.oneDriveLink)}
              placeholder="https://onedrive.live.com/..."
              className={inputClass}
            />
            {errors.oneDriveLink && (
              <p className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.oneDriveLink}
              </p>
            )}
          </div>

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
                : initialAssignment
                ? 'Save Changes'
                : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
