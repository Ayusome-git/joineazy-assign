import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink, Plus, Users } from 'lucide-react';
import { CourseAssignmentFormModal } from '../components/assignments/CourseAssignmentFormModal';
import { TrackingModal } from '../components/assignments/TrackingModal';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { ProgressBar } from '../components/common/ProgressBar';
import { SearchInput } from '../components/common/SearchInput';
import { ManageEnrollmentsModal } from '../components/courses/ManageEnrollmentsModal';
import { useUI } from '../hooks/useUI';
import { getApiErrorMessage } from '../services/api';
import {
  createAssignmentRequest,
  deleteAssignmentRequest,
  fetchProfessorAssignments,
  updateAssignmentRequest,
} from '../services/assignment.service';
import { fetchProfessorCourse } from '../services/course.service';
import type {
  AssignmentFormValues,
  CourseSummary,
  ProfessorAssignment,
  SubmissionType,
} from '../types';
import { formatDateTime } from '../utils/dateUtils';

export function ProfessorCourseAssignmentsPage() {
  const { courseId = '' } = useParams();
  const { showToast } = useUI();

  const [course, setCourse] = useState<CourseSummary | null>(null);
  const [assignments, setAssignments] = useState<ProfessorAssignment[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'ALL' | SubmissionType>('ALL');

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isStudentsOpen, setIsStudentsOpen] = useState(false);
  const [editingAssignment, setEditingAssignment] =
    useState<ProfessorAssignment | null>(null);
  const [deletingAssignment, setDeletingAssignment] =
    useState<ProfessorAssignment | null>(null);
  const [trackingAssignmentId, setTrackingAssignmentId] = useState<
    string | null
  >(null);

  const load = useCallback(async () => {
    if (!courseId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [courseData, assignmentData] = await Promise.all([
        fetchProfessorCourse(courseId),
        fetchProfessorAssignments(courseId),
      ]);
      setCourse(courseData);
      setAssignments(assignmentData);
    } catch (err) {
      setError(getApiErrorMessage(err, "We couldn't load course assignments."));
    } finally {
      setIsLoading(false);
    }
  }, [courseId]);

  useEffect(() => {
    void load();
  }, [load]);

  const filteredAssignments = useMemo(() => {
    const query = search.trim().toLowerCase();
    return assignments.filter((a) => {
      if (query) {
        const matches =
          a.title.toLowerCase().includes(query) ||
          a.description.toLowerCase().includes(query);
        if (!matches) return false;
      }
      if (typeFilter !== 'ALL' && a.submissionType !== typeFilter) return false;
      return true;
    });
  }, [assignments, search, typeFilter]);

  const handleSave = async (values: AssignmentFormValues) => {
    setIsBusy(true);
    try {
      if (editingAssignment) {
        await updateAssignmentRequest(editingAssignment.id, values);
        showToast('Assignment updated.');
      } else {
        await createAssignmentRequest(courseId, values);
        showToast('Assignment created successfully.');
      }
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to save assignment.'), 'error');
      throw err;
    } finally {
      setIsBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deletingAssignment) return;
    setIsBusy(true);
    try {
      await deleteAssignmentRequest(deletingAssignment.id);
      setDeletingAssignment(null);
      showToast('Assignment deleted.');
      await load();
    } catch (err) {
      showToast(
        getApiErrorMessage(err, 'Unable to delete assignment.'),
        'error'
      );
    } finally {
      setIsBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link
          to="/professor"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Courses
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            {course && (
              <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                {course.code}
                {course.semester ? ` · ${course.semester}` : ''}
                {typeof course.studentCount === 'number'
                  ? ` · ${course.studentCount} enrolled students`
                  : ''}
              </p>
            )}
            <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
              {course ? course.name : 'Course Assignments'}
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsStudentsOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 px-3.5 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
            >
              <Users className="h-4 w-4" aria-hidden="true" />
              Manage students
            </button>
            <button
              type="button"
              onClick={() => {
                setEditingAssignment(null);
                setIsFormOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 rounded-md bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-sm font-medium text-white cursor-pointer"
            >
              <Plus className="h-4 w-4" aria-hidden="true" />
              New assignment
            </button>
          </div>
        </div>
      </div>

      {isLoading ? (
        <LoadingState />
      ) : error ? (
        <div
          role="alert"
          className="rounded-lg border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-4 flex flex-wrap items-center justify-between gap-3 text-sm text-red-700 dark:text-red-300"
        >
          <span>{error}</span>
          <button
            type="button"
            onClick={() => void load()}
            className="rounded-md bg-red-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-red-700 cursor-pointer"
          >
            Retry
          </button>
        </div>
      ) : (
        <>
          {assignments.length > 0 && (
            <div className="flex flex-col sm:flex-row gap-2.5">
              <SearchInput
                value={search}
                onChange={setSearch}
                placeholder="Search assignments..."
              />
              <select
                aria-label="Filter by submission type"
                value={typeFilter}
                onChange={(e) =>
                  setTypeFilter(e.target.value as 'ALL' | SubmissionType)
                }
                className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-700 dark:text-slate-200 focus:border-blue-600 focus:outline-none cursor-pointer"
              >
                <option value="ALL">All types</option>
                <option value="INDIVIDUAL">Individual</option>
                <option value="GROUP">Group</option>
              </select>
            </div>
          )}

          {assignments.length === 0 ? (
            <EmptyState
              title="No assignments yet"
              description="Create your first assignment for this course."
              action={
                <button
                  type="button"
                  onClick={() => {
                    setEditingAssignment(null);
                    setIsFormOpen(true);
                  }}
                  className="rounded-md bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-medium text-white cursor-pointer"
                >
                  Create assignment
                </button>
              }
            />
          ) : filteredAssignments.length === 0 ? (
            <EmptyState
              title="No matching assignments"
              description="No assignments match your search or selected filter."
            />
          ) : (
            <div className="space-y-3">
              {filteredAssignments.map((assignment) => (
                <article
                  key={assignment.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <button
                        type="button"
                        onClick={() => setTrackingAssignmentId(assignment.id)}
                        className="text-left text-base font-medium text-slate-900 dark:text-slate-100 hover:text-blue-600 dark:hover:text-blue-400 cursor-pointer"
                      >
                        {assignment.title}
                      </button>
                      <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
                        {assignment.description}
                      </p>
                    </div>
                    <span className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                      {assignment.submissionType === 'GROUP'
                        ? 'Group'
                        : 'Individual'}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                    <span>Due {formatDateTime(assignment.deadline)}</span>
                    <a
                      href={assignment.oneDriveLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      Open OneDrive link
                      <ExternalLink className="h-3 w-3" aria-hidden="true" />
                    </a>
                  </div>

                  <div className="space-y-1.5 pt-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600 dark:text-slate-400">
                        {assignment.progress.submittedCount} of{' '}
                        {assignment.progress.totalCount}{' '}
                        {assignment.progress.unit} submitted
                      </span>
                      <span className="font-semibold text-slate-900 dark:text-slate-100">
                        {assignment.progress.percentage}%
                      </span>
                    </div>
                    <ProgressBar
                      percentage={assignment.progress.percentage}
                      tone={
                        assignment.progress.percentage === 100
                          ? 'green'
                          : 'blue'
                      }
                    />
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-xs font-medium">
                    <button
                      type="button"
                      onClick={() => setTrackingAssignmentId(assignment.id)}
                      className="text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                    >
                      View submissions
                    </button>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setEditingAssignment(assignment);
                          setIsFormOpen(true);
                        }}
                        className="text-slate-700 dark:text-slate-300 hover:underline cursor-pointer"
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeletingAssignment(assignment)}
                        className="text-red-600 dark:text-red-400 hover:underline cursor-pointer"
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </>
      )}

      {isFormOpen && (
        <CourseAssignmentFormModal
          key={editingAssignment?.id ?? 'new'}
          initialAssignment={editingAssignment}
          isBusy={isBusy}
          onSubmit={handleSave}
          onClose={() => {
            setIsFormOpen(false);
            setEditingAssignment(null);
          }}
        />
      )}

      {trackingAssignmentId && (
        <TrackingModal
          key={trackingAssignmentId}
          assignmentId={trackingAssignmentId}
          onClose={() => setTrackingAssignmentId(null)}
        />
      )}

      {isStudentsOpen && course && (
        <ManageEnrollmentsModal
          courseId={course.id}
          courseName={`${course.name} (${course.code})`}
          onChanged={() => void load()}
          onClose={() => setIsStudentsOpen(false)}
        />
      )}

      <ConfirmDialog
        isOpen={Boolean(deletingAssignment)}
        title="Delete assignment?"
        description={
          deletingAssignment
            ? `Are you sure you want to delete "${deletingAssignment.title}"? All associated acknowledgements will be permanently removed.`
            : ''
        }
        confirmLabel="Delete"
        variant="danger"
        isBusy={isBusy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeletingAssignment(null)}
      />
    </div>
  );
}
