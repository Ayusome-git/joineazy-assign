import { useEffect, useId, useMemo, useState } from 'react';
import { X } from 'lucide-react';
import { useUI } from '../../hooks/useUI';
import { getApiErrorMessage } from '../../services/api';
import {
  enrollStudentsRequest,
  fetchCourseStudents,
  unenrollStudentRequest,
  type SimpleStudent,
} from '../../services/course.service';
import { SearchInput } from '../common/SearchInput';

interface ManageEnrollmentsModalProps {
  courseId: string;
  courseName: string;
  onChanged: () => void;
  onClose: () => void;
}

export function ManageEnrollmentsModal({
  courseId,
  courseName,
  onChanged,
  onClose,
}: ManageEnrollmentsModalProps) {
  const titleId = useId();
  const { showToast } = useUI();

  const [enrolled, setEnrolled] = useState<SimpleStudent[]>([]);
  const [available, setAvailable] = useState<SimpleStudent[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isBusy) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isBusy, onClose]);

  useEffect(() => {
    let active = true;
    fetchCourseStudents(courseId)
      .then((data) => {
        if (!active) return;
        setEnrolled(data.enrolledStudents);
        setAvailable(data.availableStudents);
      })
      .catch((err) => {
        if (!active) return;
        setError(getApiErrorMessage(err, 'Unable to load students.'));
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [courseId]);

  const toggleStudent = (studentId: string) => {
    setSelectedIds((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
    setError(null);
  };

  const filteredAvailable = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return available;
    return available.filter(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query)
    );
  }, [available, search]);

  const filteredEnrolled = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) return enrolled;
    return enrolled.filter(
      (s) =>
        s.name.toLowerCase().includes(query) ||
        s.email.toLowerCase().includes(query)
    );
  }, [enrolled, search]);

  const handleSelectAll = () => {
    const visibleIds = filteredAvailable.map((s) => s.id);
    setSelectedIds((prev) => Array.from(new Set([...prev, ...visibleIds])));
    setError(null);
  };

  const handleDeselectAll = () => {
    setSelectedIds([]);
  };

  const handleEnrollSelected = async (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedIds.length === 0) {
      setError('Select at least one student to enroll.');
      return;
    }

    setIsBusy(true);
    setError(null);
    try {
      const added = await enrollStudentsRequest(courseId, selectedIds);
      const addedSet = new Set(added.map((s) => s.id));
      setEnrolled((prev) =>
        [...prev, ...added].sort((a, b) => a.name.localeCompare(b.name))
      );
      setAvailable((prev) => prev.filter((s) => !addedSet.has(s.id)));
      setSelectedIds([]);
      showToast(
        added.length === 1
          ? `Enrolled ${added[0].name}.`
          : `Enrolled ${added.length} students.`
      );
      onChanged();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to enroll selected students.'));
    } finally {
      setIsBusy(false);
    }
  };

  const handleRemove = async (student: SimpleStudent) => {
    setIsBusy(true);
    setError(null);
    try {
      await unenrollStudentRequest(courseId, student.id);
      setEnrolled((prev) => prev.filter((s) => s.id !== student.id));
      setAvailable((prev) =>
        [...prev, student].sort((a, b) => a.name.localeCompare(b.name))
      );
      showToast(`Removed ${student.name} from course.`);
      onChanged();
    } catch (err) {
      setError(getApiErrorMessage(err, 'Unable to remove student.'));
    } finally {
      setIsBusy(false);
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
        className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div>
            <h2
              id={titleId}
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              Manage Students
            </h2>
            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
              {courseName}
            </p>
          </div>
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

        <div className="overflow-y-auto px-5 py-4 space-y-5">
          {isLoading ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading students...
            </p>
          ) : (
            <>
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search students by name or email..."
                ariaLabel="Search students"
              />

              {/* Bulk Enroll Checklist */}
              <form
                onSubmit={(e) => void handleEnrollSelected(e)}
                className="space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Enroll students
                  </span>
                  {filteredAvailable.length > 0 && (
                    <div className="flex items-center gap-3 text-xs">
                      <span className="text-slate-500 dark:text-slate-400">
                        {selectedIds.length} selected
                      </span>
                      <button
                        type="button"
                        onClick={handleSelectAll}
                        disabled={
                          isBusy ||
                          filteredAvailable.every((s) =>
                            selectedIds.includes(s.id)
                          )
                        }
                        className="font-medium text-blue-600 dark:text-blue-400 hover:underline disabled:opacity-40 cursor-pointer"
                      >
                        Select all
                      </button>
                      <button
                        type="button"
                        onClick={handleDeselectAll}
                        disabled={isBusy || selectedIds.length === 0}
                        className="font-medium text-slate-600 dark:text-slate-400 hover:underline disabled:opacity-40 cursor-pointer"
                      >
                        Deselect all
                      </button>
                    </div>
                  )}
                </div>

                {available.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    All registered students are already enrolled in this course.
                  </p>
                ) : filteredAvailable.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    No available students match &ldquo;{search}&rdquo;.
                  </p>
                ) : (
                  <>
                    <div className="max-h-48 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 rounded-md border border-slate-200 dark:border-slate-800">
                      {filteredAvailable.map((student) => {
                        const checked = selectedIds.includes(student.id);
                        return (
                          <label
                            key={student.id}
                            className="flex items-center gap-3 px-3.5 py-2.5 hover:bg-slate-50 dark:hover:bg-slate-800/40 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={checked}
                              disabled={isBusy}
                              onChange={() => toggleStudent(student.id)}
                              className="h-4 w-4 rounded accent-blue-600 cursor-pointer"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                                {student.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                {student.email}
                              </p>
                            </div>
                          </label>
                        );
                      })}
                    </div>

                    <div className="flex justify-end">
                      <button
                        type="submit"
                        disabled={isBusy || selectedIds.length === 0}
                        className="rounded-md bg-blue-600 hover:bg-blue-700 disabled:opacity-50 px-4 py-2 text-sm font-medium text-white cursor-pointer"
                      >
                        {isBusy
                          ? 'Enrolling...'
                          : selectedIds.length > 0
                          ? `Enroll selected (${selectedIds.length})`
                          : 'Enroll selected'}
                      </button>
                    </div>
                  </>
                )}
              </form>

              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-red-200 dark:border-red-900/70 bg-red-50 dark:bg-red-950/40 px-3 py-2 text-xs text-red-700 dark:text-red-300"
                >
                  {error}
                </p>
              )}

              {/* Enrolled List */}
              <div className="space-y-2 border-t border-slate-200 dark:border-slate-800 pt-4">
                <h3 className="text-xs font-medium uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Enrolled Students ({enrolled.length})
                </h3>

                {enrolled.length === 0 ? (
                  <p className="text-sm text-slate-500 dark:text-slate-400 py-2">
                    No students enrolled yet.
                  </p>
                ) : filteredEnrolled.length === 0 ? (
                  <p className="text-xs text-slate-500 dark:text-slate-400 py-2">
                    No enrolled students match &ldquo;{search}&rdquo;.
                  </p>
                ) : (
                  <ul className="divide-y divide-slate-200 dark:divide-slate-800 rounded-md border border-slate-200 dark:border-slate-800">
                    {filteredEnrolled.map((student) => (
                      <li
                        key={student.id}
                        className="flex items-center justify-between gap-3 px-3.5 py-2.5"
                      >
                        <div className="min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                            {student.name}
                          </p>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {student.email}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleRemove(student)}
                          aria-label={`Remove ${student.name}`}
                          className="text-xs font-medium text-red-600 dark:text-red-400 hover:underline disabled:opacity-50 cursor-pointer shrink-0"
                        >
                          Remove
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </>
          )}
        </div>

        <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
