import { useEffect, useId, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { Assignment, AssignmentFormValues } from '../../types';
import { getOffsetDateString } from '../../utils/dateUtils';

interface AssignmentFormModalProps {
  isOpen: boolean;
  initialAssignment: Assignment | null;
  isBusy: boolean;
  onSubmit: (values: AssignmentFormValues) => Promise<void>;
  onClose: () => void;
}

interface FormErrors {
  title?: string;
  description?: string;
  dueDate?: string;
  driveLink?: string;
  assignedStudentIds?: string;
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function getInitialValues(
  assignment: Assignment | null,
  allStudentIds: string[]
): AssignmentFormValues {
  if (!assignment) {
    return {
      title: '',
      description: '',
      dueDate: getOffsetDateString(7),
      driveLink: '',
      audience: 'all',
      assignedStudentIds: [...allStudentIds],
    };
  }

  const isAll =
    allStudentIds.length > 0 &&
    allStudentIds.every((id) => assignment.assignedStudentIds.includes(id)) &&
    assignment.assignedStudentIds.length === allStudentIds.length;

  return {
    title: assignment.title,
    description: assignment.description,
    dueDate: assignment.dueDate,
    driveLink: assignment.driveLink,
    audience: isAll ? 'all' : 'selected',
    assignedStudentIds: [...assignment.assignedStudentIds],
  };
}

export function AssignmentFormModal({
  isOpen,
  initialAssignment,
  isBusy,
  onSubmit,
  onClose,
}: AssignmentFormModalProps) {
  const { students } = useApp();
  const allStudentIds = useMemo(() => students.map((s) => s.id), [students]);
  const titleId = useId();
  const [values, setValues] = useState<AssignmentFormValues>(() =>
    getInitialValues(initialAssignment, allStudentIds)
  );
  const [errors, setErrors] = useState<FormErrors>({});

  useEffect(() => {
    if (isOpen) {
      setValues(getInitialValues(initialAssignment, allStudentIds));
      setErrors({});
    }
  }, [isOpen, initialAssignment, allStudentIds]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, isBusy, onClose]);

  if (!isOpen) return null;

  const isEditMode = Boolean(initialAssignment);

  const validate = (): FormErrors => {
    const nextErrors: FormErrors = {};
    if (!values.title.trim()) {
      nextErrors.title = 'Assignment title is required.';
    }
    if (!values.description.trim()) {
      nextErrors.description = 'Description is required.';
    }
    if (!values.dueDate) {
      nextErrors.dueDate = 'Due date is required.';
    }
    if (!values.driveLink.trim()) {
      nextErrors.driveLink = 'Google Drive or submission link is required.';
    } else if (!isValidHttpUrl(values.driveLink)) {
      nextErrors.driveLink = 'Please enter a valid URL starting with http:// or https://.';
    }
    if (values.audience === 'selected' && values.assignedStudentIds.length === 0) {
      nextErrors.assignedStudentIds = 'Select at least one student.';
    }
    return nextErrors;
  };

  const handleToggleStudent = (studentId: string) => {
    setValues((prev) => {
      const exists = prev.assignedStudentIds.includes(studentId);
      const nextIds = exists
        ? prev.assignedStudentIds.filter((id) => id !== studentId)
        : [...prev.assignedStudentIds, studentId];
      return { ...prev, assignedStudentIds: nextIds };
    });
    setErrors((prev) => ({ ...prev, assignedStudentIds: undefined }));
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    try {
      await onSubmit(values);
      onClose();
    } catch {
      // Error feedback is handled in AppContext
    }
  };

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
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg"
      >
        <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 px-6 py-4">
          <h2
            id={titleId}
            className="text-lg font-semibold text-slate-900 dark:text-slate-100"
          >
            {isEditMode ? 'Edit Assignment' : 'Create Assignment'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            disabled={isBusy}
            aria-label="Close modal"
            className="rounded-lg p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-50 cursor-pointer"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <form onSubmit={(e) => void handleFormSubmit(e)} className="overflow-y-auto px-6 py-5 space-y-4">
          <div>
            <label
              htmlFor="assign-title"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Title <span className="text-red-500">*</span>
            </label>
            <input
              id="assign-title"
              type="text"
              value={values.title}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, title: e.target.value }));
                setErrors((prev) => ({ ...prev, title: undefined }));
              }}
              aria-invalid={Boolean(errors.title)}
              aria-describedby={errors.title ? 'assign-title-error' : undefined}
              placeholder="e.g., React State Management Lab"
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {errors.title && (
              <p id="assign-title-error" className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.title}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="assign-desc"
              className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
            >
              Description <span className="text-red-500">*</span>
            </label>
            <textarea
              id="assign-desc"
              rows={3}
              value={values.description}
              onChange={(e) => {
                setValues((prev) => ({ ...prev, description: e.target.value }));
                setErrors((prev) => ({ ...prev, description: undefined }));
              }}
              aria-invalid={Boolean(errors.description)}
              aria-describedby={errors.description ? 'assign-desc-error' : undefined}
              placeholder="Provide clear instructions and deliverables..."
              className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
            />
            {errors.description && (
              <p id="assign-desc-error" className="mt-1 text-xs text-red-600 dark:text-red-400">
                {errors.description}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="assign-due"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
              >
                Due Date <span className="text-red-500">*</span>
              </label>
              <input
                id="assign-due"
                type="date"
                value={values.dueDate}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, dueDate: e.target.value }));
                  setErrors((prev) => ({ ...prev, dueDate: undefined }));
                }}
                aria-invalid={Boolean(errors.dueDate)}
                aria-describedby={errors.dueDate ? 'assign-due-error' : undefined}
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              {errors.dueDate && (
                <p id="assign-due-error" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.dueDate}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="assign-link"
                className="block text-sm font-medium text-slate-700 dark:text-slate-200 mb-1"
              >
                Drive Submission Link <span className="text-red-500">*</span>
              </label>
              <input
                id="assign-link"
                type="url"
                value={values.driveLink}
                onChange={(e) => {
                  setValues((prev) => ({ ...prev, driveLink: e.target.value }));
                  setErrors((prev) => ({ ...prev, driveLink: undefined }));
                }}
                aria-invalid={Boolean(errors.driveLink)}
                aria-describedby={errors.driveLink ? 'assign-link-error' : undefined}
                placeholder="https://drive.google.com/..."
                className="w-full rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-600/20"
              />
              {errors.driveLink && (
                <p id="assign-link-error" className="mt-1 text-xs text-red-600 dark:text-red-400">
                  {errors.driveLink}
                </p>
              )}
            </div>
          </div>

          {/* Audience Targeting */}
          <fieldset className="space-y-2.5 pt-1">
            <legend className="block text-sm font-medium text-slate-700 dark:text-slate-200">
              Assignment Audience
            </legend>

            <div className="grid grid-cols-2 gap-2.5">
              <label
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium cursor-pointer transition-colors ${
                  values.audience === 'all'
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="audience"
                  value="all"
                  checked={values.audience === 'all'}
                  onChange={() => {
                    setValues((prev) => ({
                      ...prev,
                      audience: 'all',
                      assignedStudentIds: [...allStudentIds],
                    }));
                    setErrors((prev) => ({ ...prev, assignedStudentIds: undefined }));
                  }}
                  className="accent-blue-600"
                />
                All Students ({students.length})
              </label>

              <label
                className={`flex items-center gap-2 rounded-xl border px-3.5 py-2.5 text-sm font-medium cursor-pointer transition-colors ${
                  values.audience === 'selected'
                    ? 'border-blue-600 bg-blue-50/70 dark:bg-blue-950/40 text-blue-700 dark:text-blue-300'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                }`}
              >
                <input
                  type="radio"
                  name="audience"
                  value="selected"
                  checked={values.audience === 'selected'}
                  onChange={() =>
                    setValues((prev) => ({
                      ...prev,
                      audience: 'selected',
                    }))
                  }
                  className="accent-blue-600"
                />
                Selected Students
              </label>
            </div>

            {values.audience === 'selected' && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-950/50 p-3 space-y-2">
                <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
                  <span>{values.assignedStudentIds.length} selected</span>
                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() =>
                        setValues((prev) => ({
                          ...prev,
                          assignedStudentIds: [...allStudentIds],
                        }))
                      }
                      className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      Select all
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setValues((prev) => ({ ...prev, assignedStudentIds: [] }))
                      }
                      className="text-slate-500 hover:underline cursor-pointer"
                    >
                      Clear
                    </button>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {students.map((student) => {
                    const checked = values.assignedStudentIds.includes(student.id);
                    return (
                      <label
                        key={student.id}
                        className="flex items-center justify-between rounded-lg px-2.5 py-1.5 hover:bg-white dark:hover:bg-slate-900 cursor-pointer text-sm"
                      >
                        <div className="flex items-center gap-2.5">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => handleToggleStudent(student.id)}
                            className="h-4 w-4 rounded accent-blue-600"
                          />
                          <span className="font-medium text-slate-800 dark:text-slate-200">
                            {student.name}
                          </span>
                        </div>
                        <span className="text-xs text-slate-500 dark:text-slate-400 hidden sm:inline">
                          {student.email}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}

            {errors.assignedStudentIds && (
              <p className="text-xs text-red-600 dark:text-red-400">
                {errors.assignedStudentIds}
              </p>
            )}
          </fieldset>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2.5 pt-3 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={onClose}
              disabled={isBusy}
              className="inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isBusy}
              className="inline-flex items-center justify-center rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white shadow-xs disabled:opacity-60 cursor-pointer"
            >
              {isBusy
                ? 'Saving...'
                : isEditMode
                ? 'Save Changes'
                : 'Create Assignment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
