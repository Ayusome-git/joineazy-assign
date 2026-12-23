import { useEffect, useId, useState } from 'react';
import { ExternalLink, X } from 'lucide-react';
import { getApiErrorMessage } from '../../services/api';
import { fetchAssignmentTracking } from '../../services/assignment.service';
import type { AssignmentTrackingResponse } from '../../types';
import { formatDateTime } from '../../utils/dateUtils';
import { ProgressBar } from '../common/ProgressBar';
import { StatusBadge } from '../common/StatusBadge';

interface TrackingModalProps {
  assignmentId: string;
  onClose: () => void;
}

export function TrackingModal({ assignmentId, onClose }: TrackingModalProps) {
  const titleId = useId();
  const [tracking, setTracking] = useState<AssignmentTrackingResponse | null>(
    null
  );
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  useEffect(() => {
    let active = true;
    fetchAssignmentTracking(assignmentId)
      .then((data) => {
        if (active) setTracking(data);
      })
      .catch((err) => {
        if (active) {
          setError(
            getApiErrorMessage(err, 'Unable to load submission tracking.')
          );
        }
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [assignmentId]);

  const unitLabel = tracking?.type === 'GROUP' ? 'groups' : 'students';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/50"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg"
      >
        <div className="flex items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 px-5 py-4">
          <div className="space-y-1">
            <h2
              id={titleId}
              className="text-base font-semibold text-slate-900 dark:text-slate-100"
            >
              {tracking ? tracking.assignment.title : 'Submission Tracking'}
            </h2>
            {tracking && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                <span>
                  {tracking.assignment.submissionType === 'GROUP'
                    ? 'Group assignment'
                    : 'Individual assignment'}
                </span>
                <span>Due {formatDateTime(tracking.assignment.deadline)}</span>
                <a
                  href={tracking.assignment.oneDriveLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-blue-600 dark:text-blue-400 hover:underline"
                >
                  OneDrive link
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close tracking modal"
            className="rounded p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4 space-y-4">
          {isLoading ? (
            <p className="py-8 text-center text-sm text-slate-500 dark:text-slate-400">
              Loading submission tracking...
            </p>
          ) : error ? (
            <p
              role="alert"
              className="rounded-md border border-red-200 dark:border-red-900 bg-red-50 dark:bg-red-950/40 p-3 text-sm text-red-700 dark:text-red-300"
            >
              {error}
            </p>
          ) : tracking ? (
            <>
              <div className="rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 p-4 space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-medium text-slate-700 dark:text-slate-300">
                    {tracking.submittedCount} of {tracking.totalCount}{' '}
                    {unitLabel} submitted
                  </span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">
                    {tracking.percentage}%
                  </span>
                </div>
                <ProgressBar
                  percentage={tracking.percentage}
                  tone={tracking.percentage === 100 ? 'green' : 'blue'}
                />
              </div>

              {tracking.type === 'INDIVIDUAL' ? (
                tracking.students.length === 0 ? (
                  <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                    No students are enrolled in this course yet.
                  </p>
                ) : (
                  <>
                    <div className="hidden sm:block overflow-hidden rounded-md border border-slate-200 dark:border-slate-800">
                      <table className="w-full text-left text-sm">
                        <thead className="bg-slate-50 dark:bg-slate-800/70 text-xs uppercase tracking-wider text-slate-500 dark:text-slate-400">
                          <tr>
                            <th className="px-4 py-2.5 font-medium">Student</th>
                            <th className="px-4 py-2.5 font-medium">Status</th>
                            <th className="px-4 py-2.5 font-medium">
                              Acknowledged At
                            </th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                          {tracking.students.map((st) => (
                            <tr key={st.id}>
                              <td className="px-4 py-2.5">
                                <p className="font-medium text-slate-900 dark:text-slate-100">
                                  {st.name}
                                </p>
                                <p className="text-xs text-slate-500 dark:text-slate-400">
                                  {st.email}
                                </p>
                              </td>
                              <td className="px-4 py-2.5">
                                <StatusBadge
                                  status={
                                    st.status === 'SUBMITTED'
                                      ? 'acknowledged'
                                      : 'pending'
                                  }
                                />
                              </td>
                              <td className="px-4 py-2.5 text-xs text-slate-600 dark:text-slate-400">
                                {st.acknowledgedAt
                                  ? formatDateTime(st.acknowledgedAt)
                                  : '—'}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>

                    <div className="sm:hidden space-y-2">
                      {tracking.students.map((st) => (
                        <div
                          key={st.id}
                          className="rounded-md border border-slate-200 dark:border-slate-800 p-3 space-y-1"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                                {st.name}
                              </p>
                              <p className="text-xs text-slate-500 dark:text-slate-400">
                                {st.email}
                              </p>
                            </div>
                            <StatusBadge
                              status={
                                st.status === 'SUBMITTED'
                                  ? 'acknowledged'
                                  : 'pending'
                              }
                            />
                          </div>
                          {st.acknowledgedAt && (
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              Acknowledged {formatDateTime(st.acknowledgedAt)}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </>
                )
              ) : tracking.groups.length === 0 ? (
                <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
                  No groups have been created in this course yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {tracking.groups.map((group) => (
                    <div
                      key={group.id}
                      className="rounded-md border border-slate-200 dark:border-slate-800 p-4 space-y-2.5"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                            {group.name}
                          </h3>
                          <p className="text-xs text-slate-500 dark:text-slate-400">
                            Leader: {group.leader.name}
                          </p>
                        </div>
                        <StatusBadge
                          status={
                            group.status === 'SUBMITTED'
                              ? 'acknowledged'
                              : 'pending'
                          }
                        />
                      </div>

                      <div className="text-xs text-slate-600 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          Members:{' '}
                        </span>
                        {group.members.map((m) => m.name).join(', ')}
                      </div>

                      {group.status === 'SUBMITTED' &&
                        group.acknowledgedBy &&
                        group.acknowledgedAt && (
                          <p className="text-xs text-green-700 dark:text-green-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                            Acknowledged by {group.acknowledgedBy.name} ·{' '}
                            {formatDateTime(group.acknowledgedAt)}
                          </p>
                        )}
                    </div>
                  ))}
                </div>
              )}
            </>
          ) : null}
        </div>

        <div className="flex justify-end border-t border-slate-200 dark:border-slate-800 px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-4 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-700 cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
