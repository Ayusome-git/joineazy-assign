import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ExternalLink } from 'lucide-react';
import { ConfirmDialog } from '../components/common/ConfirmDialog';
import { EmptyState } from '../components/common/EmptyState';
import { LoadingState } from '../components/common/LoadingState';
import { SearchInput } from '../components/common/SearchInput';
import { StatusBadge } from '../components/common/StatusBadge';
import { CourseGroupPanel } from '../components/groups/CourseGroupPanel';
import { useUI } from '../hooks/useUI';
import { getApiErrorMessage } from '../services/api';
import {
  acknowledgeGroupRequest,
  acknowledgeIndividualRequest,
  fetchStudentAssignments,
} from '../services/assignment.service';
import { fetchStudentCourse } from '../services/course.service';
import {
  createGroupRequest,
  fetchCourseGroups,
  fetchMyGroup,
  joinGroupRequest,
} from '../services/group.service';
import type {
  CourseGroup,
  CourseSummary,
  StudentAssignment,
} from '../types';
import { formatDateTime, getAssignmentStatus } from '../utils/dateUtils';

type FilterChip = 'ALL' | 'PENDING' | 'ACKNOWLEDGED' | 'OVERDUE' | 'INDIVIDUAL' | 'GROUP';

export function StudentCourseAssignmentsPage() {
  const { courseId = '' } = useParams();
  const { showToast } = useUI();

  const [course, setCourse] = useState<CourseSummary | null>(null);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [myGroup, setMyGroup] = useState<CourseGroup | null>(null);
  const [groups, setGroups] = useState<CourseGroup[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isBusy, setIsBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState<FilterChip>('ALL');

  const [confirmTarget, setConfirmTarget] = useState<StudentAssignment | null>(
    null
  );

  const load = useCallback(async () => {
    if (!courseId) return;
    setIsLoading(true);
    setError(null);
    try {
      const [courseData, assignmentData, myGroupData, groupList] =
        await Promise.all([
          fetchStudentCourse(courseId),
          fetchStudentAssignments(courseId),
          fetchMyGroup(courseId),
          fetchCourseGroups(courseId),
        ]);
      setCourse(courseData);
      setAssignments(assignmentData);
      setMyGroup(myGroupData);
      setGroups(groupList);
    } catch (err) {
      setError(getApiErrorMessage(err, "We couldn't load your assignments."));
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

      const status = getAssignmentStatus(a.deadline, a.isAcknowledged);
      if (activeFilter === 'PENDING' && status !== 'pending') return false;
      if (activeFilter === 'ACKNOWLEDGED' && status !== 'acknowledged') return false;
      if (activeFilter === 'OVERDUE' && status !== 'overdue') return false;
      if (activeFilter === 'INDIVIDUAL' && a.submissionType !== 'INDIVIDUAL') return false;
      if (activeFilter === 'GROUP' && a.submissionType !== 'GROUP') return false;
      return true;
    });
  }, [assignments, search, activeFilter]);

  const handleConfirmAcknowledge = async () => {
    if (!confirmTarget) return;
    setIsBusy(true);
    try {
      if (confirmTarget.submissionType === 'GROUP') {
        await acknowledgeGroupRequest(confirmTarget.id);
      } else {
        await acknowledgeIndividualRequest(confirmTarget.id);
      }
      setConfirmTarget(null);
      showToast('Submission acknowledged.');
      await load();
    } catch (err) {
      showToast(
        getApiErrorMessage(err, 'Unable to record acknowledgement.'),
        'error'
      );
    } finally {
      setIsBusy(false);
    }
  };

  const handleCreateGroup = async (name: string) => {
    setIsBusy(true);
    try {
      await createGroupRequest(courseId, name);
      showToast('Group created successfully.');
      await load();
    } finally {
      setIsBusy(false);
    }
  };

  const handleJoinGroup = async (groupId: string) => {
    setIsBusy(true);
    try {
      const joined = await joinGroupRequest(groupId);
      showToast(`Joined ${joined.name}.`);
      await load();
    } catch (err) {
      showToast(getApiErrorMessage(err, 'Unable to join group.'), 'error');
    } finally {
      setIsBusy(false);
    }
  };

  const scrollToGroupSection = () => {
    const el = document.getElementById('course-group-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      const input = document.getElementById('new-group-name');
      input?.focus();
    }
  };

  const filterChips: Array<{ value: FilterChip; label: string }> = [
    { value: 'ALL', label: 'All' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'ACKNOWLEDGED', label: 'Acknowledged' },
    { value: 'OVERDUE', label: 'Overdue' },
    { value: 'INDIVIDUAL', label: 'Individual' },
    { value: 'GROUP', label: 'Group' },
  ];

  return (
    <div className="space-y-6">
      <div className="space-y-3">
        <Link
          to="/student"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to My Courses
        </Link>

        <div>
          {course && (
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {course.code}
              {course.semester ? ` · ${course.semester}` : ''}
              {` · ${course.professor.name}`}
            </p>
          )}
          <h1 className="text-2xl font-semibold text-slate-900 dark:text-slate-100">
            {course ? course.name : 'Course Assignments'}
          </h1>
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
          <CourseGroupPanel
            myGroup={myGroup}
            availableGroups={groups}
            isBusy={isBusy}
            onCreateGroup={handleCreateGroup}
            onJoinGroup={handleJoinGroup}
          />

          <section aria-label="Course assignments" className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
                Assignments
              </h2>
              <span className="text-xs text-slate-500 dark:text-slate-400">
                {filteredAssignments.length} of {assignments.length}
              </span>
            </div>

            {assignments.length > 0 && (
              <div className="flex flex-col gap-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5">
                <SearchInput
                  value={search}
                  onChange={setSearch}
                  placeholder="Search assignments..."
                />
                <div
                  role="group"
                  aria-label="Filter assignments"
                  className="flex flex-wrap gap-1.5"
                >
                  {filterChips.map((chip) => {
                    const active = activeFilter === chip.value;
                    return (
                      <button
                        key={chip.value}
                        type="button"
                        onClick={() => setActiveFilter(chip.value)}
                        aria-pressed={active}
                        className={`rounded-md px-2.5 py-1 text-xs font-medium cursor-pointer transition-colors ${
                          active
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {chip.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {assignments.length === 0 ? (
              <EmptyState
                title="No assignments yet"
                description="Your professor has not published any assignments for this course."
              />
            ) : filteredAssignments.length === 0 ? (
              <EmptyState
                title="No matching assignments"
                description="No assignments match your search or selected filter."
                action={
                  <button
                    type="button"
                    onClick={() => {
                      setSearch('');
                      setActiveFilter('ALL');
                    }}
                    className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 cursor-pointer"
                  >
                    Clear filters
                  </button>
                }
              />
            ) : (
              <div className="space-y-3">
                {filteredAssignments.map((assignment) => {
                  const status = getAssignmentStatus(
                    assignment.deadline,
                    assignment.isAcknowledged
                  );
                  const isOverdue = status === 'overdue';
                  const isGroup = assignment.submissionType === 'GROUP';

                  return (
                    <article
                      key={assignment.id}
                      className={`rounded-lg border bg-white dark:bg-slate-900 p-4 sm:p-5 space-y-3 ${
                        isOverdue
                          ? 'border-slate-200 dark:border-slate-800 border-l-2 border-l-red-500'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-base font-medium text-slate-900 dark:text-slate-100">
                              {assignment.title}
                            </h3>
                            <span className="rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:text-slate-300">
                              {isGroup ? 'Group' : 'Individual'}
                            </span>
                          </div>
                          <p className="text-sm text-slate-600 dark:text-slate-400 max-w-3xl">
                            {assignment.description}
                          </p>
                        </div>
                        <StatusBadge status={status} />
                      </div>

                      <div
                        className={`text-xs ${
                          isOverdue
                            ? 'font-medium text-red-600 dark:text-red-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        Due {formatDateTime(assignment.deadline)}
                        {isOverdue ? ' · Overdue' : ''}
                      </div>

                      {/* Group without membership exact message */}
                      {isGroup && !assignment.myGroup && (
                        <div className="rounded-md border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-950/30 p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <p className="text-xs text-amber-800 dark:text-amber-300">
                            You are not part of any group. Create or join one to submit this assignment.
                          </p>
                          <button
                            type="button"
                            onClick={scrollToGroupSection}
                            className="rounded-md border border-amber-300 dark:border-amber-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-amber-900 dark:text-amber-200 hover:bg-amber-100 dark:hover:bg-amber-900/40 cursor-pointer shrink-0"
                          >
                            Create or Join Group
                          </button>
                        </div>
                      )}

                      <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3">
                        <a
                          href={assignment.oneDriveLink}
                          target="_blank"
                          rel="noopener noreferrer"
                          aria-label={`Open OneDrive submission link for ${assignment.title} in a new tab`}
                          className="inline-flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 hover:underline"
                        >
                          <span>Open OneDrive link</span>
                          <ExternalLink
                            className="h-3.5 w-3.5"
                            aria-hidden="true"
                          />
                        </a>

                        {/* Action / Acknowledgement State */}
                        {!isGroup ? (
                          assignment.isAcknowledged &&
                          assignment.acknowledgement ? (
                            <span className="text-xs font-medium text-green-700 dark:text-green-400">
                              Acknowledged on{' '}
                              {formatDateTime(
                                assignment.acknowledgement.acknowledgedAt
                              )}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => setConfirmTarget(assignment)}
                              className="rounded-md bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
                            >
                              Yes, I have submitted
                            </button>
                          )
                        ) : assignment.myGroup ? (
                          assignment.isAcknowledged &&
                          assignment.groupAcknowledgement ? (
                            <span className="text-xs font-medium text-green-700 dark:text-green-400">
                              Acknowledged by{' '}
                              {assignment.groupAcknowledgement.acknowledgedBy.name}{' '}
                              on{' '}
                              {formatDateTime(
                                assignment.groupAcknowledgement.acknowledgedAt
                              )}
                            </span>
                          ) : assignment.myGroup.isLeader ? (
                            <button
                              type="button"
                              onClick={() => setConfirmTarget(assignment)}
                              className="rounded-md bg-blue-600 hover:bg-blue-700 px-3.5 py-2 text-xs font-medium text-white cursor-pointer"
                            >
                              Yes, our group has submitted
                            </button>
                          ) : (
                            <span className="text-xs text-slate-500 dark:text-slate-400">
                              Waiting for your group leader to acknowledge submission.
                            </span>
                          )
                        ) : null}
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}

      <ConfirmDialog
        isOpen={Boolean(confirmTarget)}
        title={
          confirmTarget?.submissionType === 'GROUP'
            ? 'Confirm group submission'
            : 'Confirm submission'
        }
        description={
          confirmTarget?.submissionType === 'GROUP'
            ? 'Have you submitted this assignment on behalf of your group using the OneDrive link? This acknowledgement will apply to every member of your group.'
            : 'Have you submitted this assignment using the provided OneDrive link? This will record your acknowledgement and timestamp.'
        }
        confirmLabel={
          confirmTarget?.submissionType === 'GROUP'
            ? 'Confirm group acknowledgement'
            : 'Confirm acknowledgement'
        }
        cancelLabel="Cancel"
        variant="primary"
        isBusy={isBusy}
        onConfirm={() => void handleConfirmAcknowledge()}
        onCancel={() => setConfirmTarget(null)}
      />
    </div>
  );
}
